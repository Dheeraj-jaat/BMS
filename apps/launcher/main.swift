import Cocoa
import WebKit

final class AppDelegate: NSObject, NSApplicationDelegate, NSWindowDelegate, WKNavigationDelegate, WKUIDelegate, WKDownloadDelegate {
    var window: NSWindow!
    var web: WKWebView!
    var server: Process?
    var allowedPort: Int?
    var readyBuffer = Data()
    var launched = false
    var startupTimer: Timer?
    var workspaceURL: URL?

    func applicationDidFinishLaunching(_ notification: Notification) {
        NSApp.setActivationPolicy(.regular)
        let menu = NSMenu()
        let appMenuItem = NSMenuItem(); menu.addItem(appMenuItem)
        let appMenu = NSMenu(); appMenu.addItem(withTitle: "Quit AI_CORE", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q"); appMenuItem.submenu = appMenu
        let editItem = NSMenuItem(); menu.addItem(editItem)
        let edit = NSMenu(title: "Edit")
        for (title, action, key) in [("Copy", "copy:", "c"), ("Paste", "paste:", "v"), ("Cut", "cut:", "x"), ("Select All", "selectAll:", "a")] { edit.addItem(withTitle: title, action: Selector(action), keyEquivalent: key) }
        editItem.submenu = edit; NSApp.mainMenu = menu
        window = NSWindow(contentRect: NSRect(x: 0, y: 0, width: 1220, height: 840), styleMask: [.titled, .closable, .miniaturizable, .resizable], backing: .buffered, defer: false)
        window.title = "AI_CORE · Development"
        window.minSize = NSSize(width: 760, height: 600)
        window.center(); window.delegate = self; window.isReleasedWhenClosed = false
        let config = WKWebViewConfiguration()
        config.websiteDataStore = .nonPersistent()
        web = WKWebView(frame: NSRect(x: 0, y: 0, width: 1220, height: 840), configuration: config)
        web.autoresizingMask = [.width, .height]
        web.navigationDelegate = self; web.uiDelegate = self
        window.contentView = web; window.makeKeyAndOrderFront(nil); window.makeFirstResponder(web); NSApp.activate(ignoringOtherApps: true)
        NSWorkspace.shared.notificationCenter.addObserver(self, selector: #selector(lockBeforeSleep), name: NSWorkspace.willSleepNotification, object: nil)
        let expectedRoot = Bundle.main.bundleURL.deletingLastPathComponent().deletingLastPathComponent()
        let panel = NSOpenPanel()
        panel.title = "AI_CORE storage"
        panel.message = "Choose the AI_CORE_PROJECT folder to allow access to its local models and encrypted profiles. Existing files will not be replaced."
        panel.prompt = "Use this workspace"
        panel.directoryURL = expectedRoot
        panel.canChooseDirectories = true; panel.canChooseFiles = false; panel.allowsMultipleSelection = false
        guard panel.runModal() == .OK, let selected = panel.url else { NSApp.terminate(nil); return }
        workspaceURL = selected
        _ = selected.startAccessingSecurityScopedResource()
        launchServer()
        startupTimer = Timer.scheduledTimer(withTimeInterval: 15, repeats: false) { [weak self] _ in
            guard let self = self, !self.launched else { return }
            self.fail("The local service did not start within 15 seconds. Use Start AI_CORE.command to see startup errors. No profile was changed.")
        }
    }

    func launchServer() {
        let candidates = ["/opt/homebrew/bin/node", "/usr/local/bin/node"]
        guard let node = candidates.first(where: { FileManager.default.isExecutableFile(atPath: $0) }), let resources = Bundle.main.resourceURL else { fail("Node.js 22 or newer is required. Install Node.js, then reopen AI_CORE."); return }
        let process = Process(); process.executableURL = URL(fileURLWithPath: node)
        process.arguments = [resources.appendingPathComponent("source/apps/command-center/server.mjs").path]
        guard let workspace = workspaceURL else { fail("Choose a workspace folder first."); return }
        let root = workspace.appendingPathComponent("runtime/user")
        var env = ProcessInfo.processInfo.environment; env["AI_CORE_DATA"] = root.path; env["AI_CORE_LAUNCHER"] = "1"
        env["AI_CORE_RUNTIME"] = workspace.appendingPathComponent("runtime").path
        process.environment = env
        let pipe = Pipe(); process.standardOutput = pipe; process.standardError = FileHandle.nullDevice
        pipe.fileHandleForReading.readabilityHandler = { [weak self] handle in
            let data = handle.availableData
            DispatchQueue.main.async {
                guard let self = self, !data.isEmpty else { return }
                self.readyBuffer.append(data)
                if let lineEnd = self.readyBuffer.firstIndex(of: 10), !self.launched {
                    let line = self.readyBuffer.prefix(upTo: lineEnd)
                    guard let object = try? JSONSerialization.jsonObject(with: line) as? [String: String], let raw = object["url"], let url = URL(string: raw), url.host == "127.0.0.1" else { self.fail("The local workspace could not start."); return }
                    self.allowedPort = url.port; self.launched = true; self.startupTimer?.invalidate(); self.readyBuffer.removeAll(); self.web.load(URLRequest(url: url))
                }
            }
        }
        process.terminationHandler = { [weak self] _ in DispatchQueue.main.async { if NSApp.isRunning { self?.fail("The local workspace stopped. Close and reopen AI_CORE. Your saved profile remains encrypted.") } } }
        do { try process.run(); server = process } catch { fail("Unable to start Node.js. Check the host installation.") }
    }
    @objc func lockBeforeSleep() { web.evaluateJavaScript("document.getElementById('lock').click()", completionHandler: nil) }
    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) { fail("The workspace page failed to load (error \((error as NSError).code)). Close and reopen the application.") }
    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) { fail("The workspace page failed (error \((error as NSError).code)).") }
    func fail(_ text: String) { let alert = NSAlert(); alert.messageText = "AI_CORE needs attention"; alert.informativeText = text; alert.runModal() }
    func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool { true }
    func applicationWillTerminate(_ notification: Notification) { server?.terminationHandler = nil; server?.terminate(); workspaceURL?.stopAccessingSecurityScopedResource() }
    func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard let url = navigationAction.request.url else { decisionHandler(.cancel); return }
        if url.scheme == "blob" { decisionHandler(.download); return }
        decisionHandler(url.host == "127.0.0.1" && url.port == allowedPort ? .allow : .cancel)
    }
    func webView(_ webView: WKWebView, runJavaScriptConfirmPanelWithMessage message: String, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (Bool) -> Void) {
        let alert = NSAlert(); alert.messageText = "AI_CORE"; alert.informativeText = message; alert.addButton(withTitle: "Continue"); alert.addButton(withTitle: "Cancel"); completionHandler(alert.runModal() == .alertFirstButtonReturn)
    }
    func webView(_ webView: WKWebView, runOpenPanelWith parameters: WKOpenPanelParameters, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping ([URL]?) -> Void) {
        let panel = NSOpenPanel(); panel.allowsMultipleSelection = false; panel.canChooseDirectories = false
        panel.beginSheetModal(for: window) { result in completionHandler(result == .OK ? panel.urls : nil) }
    }
    func webView(_ webView: WKWebView, navigationAction: WKNavigationAction, didBecome download: WKDownload) { download.delegate = self }
    func download(_ download: WKDownload, decideDestinationUsing response: URLResponse, suggestedFilename: String, completionHandler: @escaping (URL?) -> Void) {
        let panel = NSSavePanel(); panel.nameFieldStringValue = "AI_CORE-backup.aicore"
        panel.beginSheetModal(for: window) { result in completionHandler(result == .OK ? panel.url : nil) }
    }
}
let application = NSApplication.shared
let delegate = AppDelegate()
application.delegate = delegate
application.run()
