// 從思源黑體取出網站會用到的字的外框（不下載任何東西）：輸出 JSON 給 font.py 做成網頁字型
import CoreText
import Foundation
let a = CommandLine.arguments
let text = try! String(contentsOfFile: a[1], encoding: .utf8)
let url = URL(fileURLWithPath: a[2]) as CFURL
let d = (CTFontManagerCreateFontDescriptorsFromURL(url) as! [CTFontDescriptor])[0]
let f = CTFontCreateWithFontDescriptor(d, 1000, nil)
var out: [[String: Any]] = []
for c in Set(text.unicodeScalars.filter { $0.value > 32 }).sorted(by: { $0.value < $1.value }) + [" ".unicodeScalars.first!] {
    var u = Array(String(c).utf16), g = [CGGlyph](repeating: 0, count: u.count)
    guard CTFontGetGlyphsForCharacters(f, &u, &g, u.count) else { FileHandle.standardError.write("沒有這個字：\(c)\n".data(using: .utf8)!); continue }
    var adv = CGSize.zero; CTFontGetAdvancesForGlyphs(f, .horizontal, &g, &adv, 1)
    var p: [[Double]] = []
    // 先把外框往內縮、再用圓頭筆描回來：凸出來的角會變圓，粗細幾乎不變
    let r: CGFloat = c.value < 0x2000 ? 30 : 15, more: CGFloat = c.value < 0x2000 ? 5 : 2
    let raw = CTFontCreatePathForGlyph(f, g[0], nil)?.normalized()
    let thin = raw.map { $0.subtracting($0.copy(strokingWithWidth: r * 2, lineCap: .round, lineJoin: .round, miterLimit: 1)) }
    let soft = thin.map { $0.union($0.copy(strokingWithWidth: (r + more) * 2, lineCap: .round, lineJoin: .round, miterLimit: 1)) }
    // 英文的撇號、引號在中文字型裡是全形，改成貼著字的寬度
    let quote = [0x2018, 0x2019, 0x201C, 0x201D].contains(c.value), box = soft?.boundingBoxOfPath ?? .zero
    var move = CGAffineTransform(translationX: quote ? 36 - box.minX : 0, y: 0); if quote { adv.width = box.width + 72 }
    soft?.copy(using: &move)?.applyWithBlock { e in
        let q = e.pointee.points, n = [CGPathElementType.moveToPoint: 1, .addLineToPoint: 1, .addQuadCurveToPoint: 2, .addCurveToPoint: 3, .closeSubpath: 0][e.pointee.type]!
        p.append([Double(e.pointee.type.rawValue)] + (0..<n).flatMap { [Double(q[$0].x), Double(q[$0].y)] })
    }
    out.append(["c": Int(c.value), "w": Double(adv.width), "p": p])
}
let meta: [String: Any] = ["ascent": CTFontGetAscent(f), "descent": CTFontGetDescent(f), "name": CTFontCopyPostScriptName(f) as String, "glyphs": out]
print(String(data: try! JSONSerialization.data(withJSONObject: meta), encoding: .utf8)!)
