import Vision
import Foundation
do {
let request = VNRecognizeTextRequest()
request.usesCPUOnly = true
request.recognitionLevel = .accurate
request.usesLanguageCorrection = false
let languages = try request.supportedRecognitionLanguages()
request.recognitionLanguages = ["vi-VN","en-US"].filter { languages.contains($0) }
let url = URL(fileURLWithPath: CommandLine.arguments[1])
try VNImageRequestHandler(url: url, options: [:]).perform([request])
for observation in request.results ?? [] {
    if let text = observation.topCandidates(1).first?.string {
        print(text.folding(options: [.diacriticInsensitive, .caseInsensitive], locale: Locale(identifier:"vi_VN")))
    }
}
} catch { print("OCR unavailable: \(error)"); exit(1) }
