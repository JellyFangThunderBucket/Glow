# Glow 4.6.2

- Network Clear immediately frees Glow’s clone and preview reader slots. The original application streams stay readable.
- Application clears site entries in local and session storage while preserving the `glow:` namespace, including launcher position, snippets, layouts, settings, and companion drafts.
- Form previews budget the serialized data, including repeated keys, quoting and delimiters. A form preview retains up to 256 entries, and individual text values and file names retain up to 4,096 UTF-16 code units. Raw string and URL-encoded previews are bounded too.
- Stream previews at exactly 128 KiB report complete only after observing the end of the stream. The Response view and HAR distinguish capture truncation from shortened display. Browser-decoded XHR text is bounded in UTF-16 code units.
- GraphQL operation labels recognize comments, commas and BOM before and between header tokens in captured operation envelopes.
- The supplied Glow Brand Kit provides the native icon, rounded README artwork, compact laurel and colors. The Guide and popup carry the heritage signature **FDS–4.5.2**. The Guide's text stays available when a site blocks its inline image.

The release covers audit findings 2–6. See the [MIT license and upstream attribution](../LICENSE.txt).
