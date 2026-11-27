import ExpoModulesCore
import ExpoUI

public final class OrganizerMenuIconsModule: Module {
  public func definition() -> ModuleDefinition {
    Name("OrganizerMenuIcons")
    ExpoUIView(GuestlistIconButton.self)
  }
}
