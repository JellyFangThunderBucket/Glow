import Foundation
import SafariServices

final class SafariWebExtensionHandler: NSObject, NSExtensionRequestHandling {
    func beginRequest(with context: NSExtensionContext) {
        // Glow does not offer native messaging to web pages.
        context.completeRequest(returningItems: nil, completionHandler: nil)
    }
}
