// macOS "lift subject": swift lift.swift <outdir> <image>...  writes a full-size grey mask per image.
import Vision
import CoreImage
import Foundation
let a = CommandLine.arguments, ctx = CIContext()
for p in a.dropFirst(2) {
  let url = URL(fileURLWithPath: p), h = VNImageRequestHandler(url: url), r = VNGenerateForegroundInstanceMaskRequest()
  try h.perform([r])
  guard let o = r.results?.first else { print("no subject", p); continue }
  let m = try o.generateScaledMaskForImage(forInstances: o.allInstances, from: h)
  let out = URL(fileURLWithPath: a[1]).appendingPathComponent(url.deletingPathExtension().lastPathComponent + ".png")
  try ctx.writePNGRepresentation(of: CIImage(cvPixelBuffer: m), to: out, format: .L8, colorSpace: CGColorSpace(name: CGColorSpace.linearGray)!)
  print(url.lastPathComponent, o.allInstances.count)
}
