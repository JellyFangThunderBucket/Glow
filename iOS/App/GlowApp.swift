import SwiftUI

@main
struct GlowApp: App {
    var body: some Scene {
        WindowGroup {
            NavigationStack {
                List {
                    Section("Set up Safari") {
                        Text("Open Settings → Apps → Safari → Extensions → Glow and turn on Allow Extension.")
                        Text("Open the website you want to inspect. In Safari’s page menu, choose Glow, then Open or hide DevTools.")
                        Text("If Safari asks for access, allow Glow on the website you want to inspect. Reload once to capture page startup.")
                    }
                    Section("About") {
                        Text("Glow is the Safari port of MobiDevTools 4.5.2 by Francesco De Stefano.")
                    }
                }
                .navigationTitle("Glow")
            }
        }
    }
}
