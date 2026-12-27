package app.bramble.mobile

import android.text.InputType
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

// Host-JVM tests for the structure walk behind onFillRequest, over a plain tree standing in for
// AssistStructure.ViewNode (the framework type can't be built off-device). Issue #56: a long chat
// in a big app must cost a bounded walk, and a real login form must still be found.
class StructureParserTest {

    private class Node(
        val name: String = "",
        val field: FieldSignals? = null,
        val children: List<Node> = emptyList(),
        val webDomain: String? = null,
        val idPackage: String? = null,
    )

    private class Reader : NodeReader<Node> {
        var visited = 0

        override fun webDomain(node: Node): String? {
            visited++
            return node.webDomain
        }

        override fun idPackage(node: Node): String? = node.idPackage

        override fun field(node: Node): FieldSignals? = node.field

        override fun childCount(node: Node): Int = node.children.size

        override fun child(node: Node, index: Int): Node = node.children[index]
    }

    private val text = FieldSignals(inputType = InputType.TYPE_CLASS_TEXT)
    private val password =
        FieldSignals(inputType = InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_VARIATION_PASSWORD)

    // A Messenger-like thread: rows of avatar + bubble + timestamp, the bubble carrying the whole
    // message as its content description, and a multi-line composer at the bottom.
    private fun chatWindow(messages: Int): Node {
        val rows = (0 until messages).map { i ->
            Node(
                "row$i",
                children = listOf(
                    Node("avatar$i"),
                    Node("bubble$i", children = listOf(Node("text$i"))),
                    Node("time$i"),
                ),
            )
        }
        val composer = Node(
            "composer",
            FieldSignals(
                inputType = InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_FLAG_MULTI_LINE,
                idEntry = "composer_edit_text",
                hint = "Aa",
                contentDescription = "Message",
            ),
        )
        return Node("root", children = listOf(Node("list", children = rows), composer))
    }

    private fun loginWindow(): Node =
        Node(
            "dialog",
            children = listOf(
                Node("email", FieldSignals(autofillHints = listOf("emailAddress"))),
                Node("pw", password),
            ),
        )

    private fun scan(vararg windows: Node, budget: Int = StructureScan.MAX_NODES_PER_WINDOW, reader: Reader = Reader()) =
        StructureScan.scan(windows.toList(), reader, budget)!!

    @Test
    fun `a login form is read in pre-order and the box just before the password becomes the username`() {
        val form = Node(
            "form",
            children = listOf(
                Node("search", text),
                Node("group", children = listOf(Node("user", text))),
                Node("pw", password),
                Node("code", FieldSignals(htmlAttributes = listOf("autocomplete" to "one-time-code"))),
            ),
        )
        val result = scan(form)
        assertEquals(listOf("user"), result.usernames.map { it.name })
        assertEquals(listOf("pw"), result.passwords.map { it.name })
        assertEquals(listOf("code"), result.otps.map { it.name })
        assertFalse(result.truncated)
    }

    @Test
    fun `a chat has nothing to fill and costs one visit per node`() {
        val reader = Reader()
        val result = scan(chatWindow(messages = 1_000), reader = reader)
        assertTrue(result.usernames.isEmpty() && result.passwords.isEmpty() && result.otps.isEmpty())
        // root + list + 1,000 rows of 5 nodes + composer
        assertEquals(5_003, result.nodeCount)
        assertEquals(result.nodeCount, reader.visited)
        assertFalse(result.truncated)
    }

    @Test
    fun `a chat past the budget stops at the budget and a login dialog in another window is still found`() {
        val reader = Reader()
        // 50,000 messages: 250,003 nodes in the thread window.
        val result = scan(chatWindow(messages = 50_000), loginWindow(), reader = reader)
        assertTrue(result.truncated)
        // The whole budget for the thread, then the three dialog nodes.
        assertEquals(StructureScan.MAX_NODES_PER_WINDOW + 3, result.nodeCount)
        assertEquals(result.nodeCount, reader.visited)
        assertEquals(listOf("email"), result.usernames.map { it.name })
        assertEquals(listOf("pw"), result.passwords.map { it.name })
    }

    @Test
    fun `deep nesting walks without recursion and keeps the field at the bottom`() {
        // Deep enough to overflow a recursive walk.
        var node = Node("pw", password)
        repeat(100_000) { node = Node("level$it", children = listOf(node)) }
        val result = scan(node, budget = 200_000)
        assertEquals(listOf("pw"), result.passwords.map { it.name })
        assertEquals(100_001, result.nodeCount)

        val bounded = scan(node)
        assertTrue(bounded.truncated)
        assertEquals(StructureScan.MAX_NODES_PER_WINDOW, bounded.nodeCount)
    }

    @Test
    fun `a cancelled request stops walking`() {
        val reader = Reader()
        var polls = 0
        val result = StructureScan.scan(listOf(chatWindow(messages = 50_000)), reader) {
            polls++
            true
        }
        assertNull(result)
        assertEquals(1, polls)
        assertEquals(255, reader.visited)
    }

    @Test
    fun `web domains and the first real id package are collected along the way`() {
        val page = Node(
            "browser",
            idPackage = "android",
            children = listOf(
                Node("toolbar", idPackage = "org.example.browser"),
                Node("web", webDomain = "accounts.example.com", children = listOf(Node("pw", password))),
                Node("frame", webDomain = "auth.example.net", idPackage = "org.other"),
            ),
        )
        val result = scan(page)
        assertEquals(listOf("accounts.example.com", "auth.example.net"), result.webDomains)
        assertEquals("org.example.browser", result.idPackage)
    }

    @Test
    fun `classification keeps its signals in priority order`() {
        assertEquals(Kind.PASSWORD, StructureScan.classify(FieldSignals(autofillHints = listOf("password"))))
        assertEquals(Kind.OTP, StructureScan.classify(FieldSignals(autofillHints = listOf("smsOTPCode"))))
        assertEquals(Kind.USERNAME, StructureScan.classify(FieldSignals(autofillHints = listOf("username"))))
        // The first decisive attribute wins, as before.
        assertEquals(
            Kind.USERNAME,
            StructureScan.classify(
                FieldSignals(htmlAttributes = listOf("autocomplete" to "username", "type" to "password")),
            ),
        )
        assertEquals(Kind.PASSWORD, StructureScan.classify(FieldSignals(htmlAttributes = listOf("TYPE" to "Password"))))
        assertEquals(
            Kind.USERNAME,
            StructureScan.classify(
                FieldSignals(inputType = InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_VARIATION_EMAIL_ADDRESS),
            ),
        )
        assertEquals(
            Kind.PASSWORD,
            StructureScan.classify(
                FieldSignals(inputType = InputType.TYPE_CLASS_NUMBER or InputType.TYPE_NUMBER_VARIATION_PASSWORD),
            ),
        )
        assertEquals(Kind.PASSWORD, StructureScan.classify(FieldSignals(idEntry = "et_pwd")))
        assertEquals(Kind.USERNAME, StructureScan.classify(FieldSignals(hint = "Phone or email")))
        assertNull(StructureScan.classify(FieldSignals(hint = "Aa", contentDescription = "Message")))
        assertTrue(StructureScan.isEditableText(FieldSignals(htmlTag = "INPUT")))
        assertFalse(StructureScan.isEditableText(FieldSignals(htmlTag = "div")))
    }

    @Test
    fun `a code-only page from chromium is found by its one-time-code hint`() {
        // #47: the signals Vanadium sent for otto.de's code field, read on device. The autocomplete
        // token arrives as a hint, and htmlInfo carries no autocomplete attribute.
        val code = FieldSignals(
            autofillHints = listOf("one-time-code"),
            htmlTag = "input",
            htmlAttributes = listOf(
                "name" to "code", "type" to "text", "label" to "Code aus der Authenticator-App",
                "ua-autofill-hints" to "", "id" to "fti-ci-input-code",
                "crowdsourcing-autofill-hints" to "NO_SERVER_DATA",
                "computed-autofill-hints" to "HTML_TYPE_ONE_TIME_CODE", "visibility" to "visible", "maxlength" to "6",
            ),
        )
        assertEquals(Kind.OTP, StructureScan.classify(code))
        val result = scan(Node(webDomain = "www.otto.de", children = listOf(Node("code", code))))
        assertEquals(listOf("code"), result.otps.map { it.name })
        assertTrue(result.usernames.isEmpty() && result.passwords.isEmpty())
    }

    // One of the code boxes on a UniFi OS console's sign-in, as Chrome sent it (read on device): the
    // page's inputmode and pattern don't come over, and the label is the text around the row.
    private fun box(
        left: Int,
        top: Int = 406,
        width: Int = 133,
        height: Int = 162,
        name: String = "",
        id: String = "",
        label: String = "Two-Factor AuthenticationEnter the 6-digit code from your authenticator app.",
        maxLength: String = "-1",
        hint: String = "",
        type: String = "text",
    ) = FieldSignals(
        htmlTag = "input",
        htmlAttributes = listOf(
            "name" to name, "type" to type, "label" to label, "ua-autofill-hints" to "", "id" to id,
            "crowdsourcing-autofill-hints" to "NO_SERVER_DATA", "computed-autofill-hints" to "UNKNOWN_TYPE",
            "maxlength" to maxLength,
        ),
        hint = hint,
        bounds = FieldBounds(left, top, width, height),
    )

    // The focused box is a little wider than the rest.
    private val consoleRow =
        listOf(box(26, width = 136), box(173), box(320), box(467), box(614), box(758))

    private fun codes(fields: List<FieldSignals>): List<String> =
        scan(Node(webDomain = "192.168.1.1", children = fields.mapIndexed { i, f -> Node("f$i", f) })).otps.map { it.name }

    @Test
    fun `a row of six bare boxes is a code`() {
        val all = listOf("f0", "f1", "f2", "f3", "f4", "f5")
        assertEquals(all, codes(consoleRow))
        assertEquals(all, codes(consoleRow.indices.map { box(26 + it * 147, label = "", maxLength = "1") }))
        // Right to left.
        assertEquals(all, codes(consoleRow.reversed()))
    }

    @Test
    fun `a row of six is still a code beside other fields`() {
        val search = box(26, top = 26, width = 543, name = "q", label = "Search", hint = "Search")
        assertEquals(listOf("f1", "f2", "f3", "f4", "f5", "f6"), codes(listOf(search) + consoleRow + search))
    }

    @Test
    fun `a box of the row before a password is not taken for the username`() {
        val fields = consoleRow + box(26, top = 700, width = 543, type = "password")
        val result = scan(Node(children = fields.mapIndexed { i, f -> Node("f$i", f) }))
        assertEquals(6, result.otps.size)
        assertTrue(result.usernames.isEmpty())
    }

    @Test
    fun `rows that only look like a code are left alone`() {
        fun row(n: Int, make: (Int) -> FieldSignals) = codes((0 until n).map(make))
        fun lastOf(odd: FieldSignals) = codes(consoleRow.dropLast(1) + odd)
        val none = emptyList<String>()
        for (n in listOf(4, 5, 7, 12)) assertEquals("$n boxes", none, row(n) { box(26 + it * 147) })
        assertEquals("named", none, row(6) { box(26 + it * 147, name = "qty$it") })
        assertEquals("with ids", none, row(6) { box(26 + it * 147, id = "qty$it") })
        assertEquals("placeholders", none, row(6) { box(26 + it * 147, hint = "0") })
        assertEquals("own labels", none, row(6) { box(26 + it * 147, label = "Size $it") })
        assertEquals("three digits each", none, row(6) { box(26 + it * 147, maxLength = "3") })
        assertEquals("wide", none, row(6) { box(26 + it * 260, width = 254, height = 91) })
        assertEquals("a column", none, row(6) { box(26, top = 26 + it * 173) })
        assertEquals("two lines", none, row(6) { box(26 + it % 3 * 147, top = 26 + it / 3 * 173) })
        assertEquals("a staircase", none, row(6) { box(26 + it * 147, top = 26 + it * 173) })
        assertEquals("no size", none, row(6) { box(0, top = 0, width = 0, height = 0) })
        assertEquals("spread out", none, row(6) { box(26 + it * 400) })
        assertEquals("on top of each other", none, row(6) { box(26 + it * 20) })
        assertEquals(
            "a native app's boxes",
            none,
            row(6) { FieldSignals(inputType = InputType.TYPE_CLASS_TEXT, bounds = FieldBounds(26 + it * 147, 406, 133, 162)) },
        )
        assertEquals("one taller", none, lastOf(box(758, height = 240)))
        assertEquals("one narrower", none, lastOf(box(758, width = 80)))
        assertEquals("one a phone number", none, lastOf(box(758, type = "tel")))
    }

    @Test
    fun `a page that marks its code keeps only the marked field`() {
        val marked = FieldSignals(autofillHints = listOf("one-time-code"), htmlTag = "input")
        assertEquals(listOf("f6"), codes(consoleRow + marked))
    }

    @Test
    fun `only the start of a long label is read`() {
        val filler = "a".repeat(StructureScan.MAX_SIGNAL_CHARS)
        assertNull(StructureScan.classify(FieldSignals(contentDescription = "$filler password")))
        assertEquals(
            Kind.PASSWORD,
            StructureScan.classify(FieldSignals(contentDescription = "Password " + "a".repeat(1_000_000))),
        )
        // A huge attribute that can't classify is never lowercased, and the one that can still wins.
        assertEquals(
            Kind.PASSWORD,
            StructureScan.classify(
                FieldSignals(htmlAttributes = listOf("value" to "x".repeat(1_000_000), "type" to "password")),
            ),
        )
    }
}
