// Joins numbered pictures into an H.264 film that televisions play from a USB stick.
// swift encode.swift <folder> <film.mp4> <frames a second>
import AVFoundation
import CoreImage

let arguments = CommandLine.arguments
guard arguments.count == 4, let rate = Int32(arguments[3]) else { fatalError("encode.swift <folder> <film.mp4> <rate>") }
let output = URL(fileURLWithPath: arguments[2])
let root = URL(fileURLWithPath: arguments[1])
let frames = FileManager.default.enumerator(at: root, includingPropertiesForKeys: nil)!
    .compactMap { $0 as? URL }.filter { $0.pathExtension == "jpg" }.sorted { $0.path < $1.path }
guard let first = frames.first, let sample = CIImage(contentsOf: first) else { fatalError("No pictures in \(root.path)") }
let size = sample.extent.size

try? FileManager.default.removeItem(at: output)
let writer = try AVAssetWriter(outputURL: output, fileType: .mp4)
let input = AVAssetWriterInput(mediaType: .video, outputSettings: [
    AVVideoCodecKey: AVVideoCodecType.h264,
    AVVideoWidthKey: Int(size.width),
    AVVideoHeightKey: Int(size.height),
    AVVideoColorPropertiesKey: [
        AVVideoColorPrimariesKey: AVVideoColorPrimaries_ITU_R_709_2,
        AVVideoTransferFunctionKey: AVVideoTransferFunction_ITU_R_709_2,
        AVVideoYCbCrMatrixKey: AVVideoYCbCrMatrix_ITU_R_709_2,
    ],
    AVVideoCompressionPropertiesKey: [
        AVVideoAverageBitRateKey: 9_000_000,
        AVVideoProfileLevelKey: AVVideoProfileLevelH264High41,
        AVVideoExpectedSourceFrameRateKey: Int(rate),
        AVVideoMaxKeyFrameIntervalKey: Int(rate) * 2,
    ],
])
input.expectsMediaDataInRealTime = false
let adaptor = AVAssetWriterInputPixelBufferAdaptor(assetWriterInput: input, sourcePixelBufferAttributes: [
    kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA,
    kCVPixelBufferWidthKey as String: Int(size.width),
    kCVPixelBufferHeightKey as String: Int(size.height),
])
writer.add(input)
guard writer.startWriting() else { fatalError("\(writer.error!)") }
writer.startSession(atSourceTime: .zero)

let context = CIContext()
let colors = CGColorSpace(name: CGColorSpace.sRGB)!
for (index, frame) in frames.enumerated() {
    autoreleasepool {
        while !input.isReadyForMoreMediaData { usleep(2000) }
        var buffer: CVPixelBuffer?
        CVPixelBufferPoolCreatePixelBuffer(nil, adaptor.pixelBufferPool!, &buffer)
        guard let buffer, let image = CIImage(contentsOf: frame) else { fatalError("Cannot read \(frame.path)") }
        context.render(image, to: buffer, bounds: image.extent, colorSpace: colors)
        guard adaptor.append(buffer, withPresentationTime: CMTime(value: CMTimeValue(index), timescale: rate)) else { fatalError("\(writer.error!)") }
    }
}
input.markAsFinished()
let done = DispatchSemaphore(value: 0)
writer.finishWriting { done.signal() }
done.wait()
guard writer.status == .completed else { fatalError("\(writer.error!)") }
print("\(frames.count) frames, \(frames.count / Int(rate)) seconds")
