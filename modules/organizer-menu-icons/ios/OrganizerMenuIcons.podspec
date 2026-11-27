Pod::Spec.new do |s|
  s.name = 'OrganizerMenuIcons'
  s.version = '1.0.0'
  s.summary = 'Figma icons in native organizer menus'
  s.description = 'Native SwiftUI menu buttons with bundled custom images.'
  s.license = { :type => 'UNLICENSED' }
  s.author = 'Celebratix'
  s.homepage = 'https://celebratix.io'
  s.source = { :git => '' }
  s.platforms = { :ios => '16.4' }
  s.swift_version = '5.9'
  s.static_framework = true
  s.dependency 'ExpoModulesCore'
  s.dependency 'ExpoUI'
  s.pod_target_xcconfig = { 'DEFINES_MODULE' => 'YES' }
  s.source_files = '**/*.swift'
  s.resource_bundles = { 'OrganizerMenuIcons' => ['Resources/*.png'] }
end
