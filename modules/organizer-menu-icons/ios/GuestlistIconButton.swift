import ExpoModulesCore
import ExpoUI
import SwiftUI
import UIKit

final class GuestlistIconButtonProps: UIBaseViewProps {
  @Field var title: String = ""
  @Field var iconName: String = "circle-plus"
  var onPress = EventDispatcher()
}

struct GuestlistIconButton: ExpoSwiftUI.View {
  @ObservedObject var props: GuestlistIconButtonProps

  var body: some SwiftUI.View {
    SwiftUI.Button(action: { props.onPress() }) {
      // Keep the Label and UIImage together in native code. A bridged image slot
      // can lose its image when SwiftUI extracts the system menu's UIAction.
      SwiftUI.Label {
        SwiftUI.Text(props.title)
      } icon: {
        SwiftUI.Image(uiImage: MenuIconAssets.image(named: props.iconName))
      }
    }
  }
}

private enum MenuIconAssets {
  static let resourceBundle: Bundle? = {
    let owner = Bundle(for: OrganizerMenuIconsModule.self)
    return [owner, Bundle.main].compactMap { bundle in
      bundle.url(forResource: "OrganizerMenuIcons", withExtension: "bundle")
        .flatMap { Bundle(url: $0) }
    }.first
  }()

  static func image(named name: String) -> UIImage {
    if let bundle = resourceBundle,
       let image = UIImage(named: name, in: bundle, compatibleWith: nil) {
      // The @1x/@2x/@3x resources all have a 20pt intrinsic size. No SwiftUI
      // frame/resizable wrapper is needed inside the menu label.
      return image.withRenderingMode(.alwaysTemplate)
    }
    assertionFailure("Missing bundled organizer menu icon: \(name)")
    return UIImage(systemName: name == "circle-plus" ? "plus.circle" : "pencil") ?? UIImage()
  }
}
