pluginManagement {
    repositories {
        // Plugin dependencies come from Maven Central; the Gradle Plugin Portal serves only the
        // plugin markers. A portal outage then no longer fails the build (main CI, 1 December 2026).
        mavenCentral()
        gradlePluginPortal()
    }
}

rootProject.name = "skillpilot-server"
