#!/bin/bash

# UnifiedSync - Universal Build Script
# Creates distribution builds for all supported platforms

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Script directory
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"

# Default build configuration
BUILD_ALL=false
BUILD_PLATFORMS=()
BUILD_ARCHS=()
CLEAN_BUILD=false
VERBOSE=false
SKIP_TESTS=false
SKIP_LINT=false
BUILD_TYPE="production"

# Supported platforms and architectures
declare -A PLATFORMS=(
    ["macos"]="darwin"
    ["linux"]="linux"
    ["windows"]="win32"
)

declare -A ARCHITECTURES=(
    ["x64"]="x64"
    ["arm64"]="arm64"
    ["ia32"]="ia32"
)

# Parse command line arguments
parse_args() {
    while [[ $# -gt 0 ]]; do
        case $1 in
            --all|-a)
                BUILD_ALL=true
                shift
                ;;
            --platform|-p)
                IFS=',' read -ra BUILD_PLATFORMS <<< "$2"
                shift 2
                ;;
            --arch|-A)
                IFS=',' read -ra BUILD_ARCHS <<< "$2"
                shift 2
                ;;
            --clean|-c)
                CLEAN_BUILD=true
                shift
                ;;
            --verbose|-v)
                VERBOSE=true
                shift
                ;;
            --skip-tests)
                SKIP_TESTS=true
                shift
                ;;
            --skip-lint)
                SKIP_LINT=true
                shift
                ;;
            --type|-t)
                BUILD_TYPE="$2"
                shift 2
                ;;
            --help|-h)
                show_help
                exit 0
                ;;
            *)
                echo -e "${RED}❌ Unknown option: $1${NC}"
                show_help
                exit 1
                ;;
        esac
    done
}

# Show help information
show_help() {
    echo -e "${CYAN}UnifiedSync - Universal Build Script${NC}"
    echo -e "${CYAN}===================================${NC}"
    echo
    echo "Usage: $0 [OPTIONS]"
    echo
    echo "Options:"
    echo "  --all, -a              Build for all supported platforms"
    echo "  --platform, -p LIST     Comma-separated platforms (macos,linux,windows)"
    echo "  --arch, -A LIST         Comma-separated architectures (x64,arm64,ia32)"
    echo "  --clean, -c             Clean build directory before building"
    echo "  --verbose, -v           Verbose output"
    echo "  --skip-tests            Skip running tests before build"
    echo "  --skip-lint             Skip code linting before build"
    echo "  --type, -t TYPE         Build type (production, development) [default: production]"
    echo "  --help, -h              Show this help message"
    echo
    echo "Examples:"
    echo "  $0 --all                               # Build for all platforms"
    echo "  $0 --platform macos,linux --arch x64   # Build x64 for macOS and Linux"
    echo "  $0 --platform windows --clean          # Clean build for Windows"
    echo
}

# Detect current platform
detect_current_platform() {
    case "$(uname -s)" in
        Darwin*)
            echo "macos"
            ;;
        Linux*)
            echo "linux"
            ;;
        CYGWIN*|MINGW*|MSYS*)
            echo "windows"
            ;;
        *)
            echo "unknown"
            ;;
    esac
}

# Detect current architecture
detect_current_arch() {
    case "$(uname -m)" in
        x86_64|amd64)
            echo "x64"
            ;;
        arm64|aarch64)
            echo "arm64"
            ;;
        i386|i686)
            echo "ia32"
            ;;
        *)
            echo "unknown"
            ;;
    esac
}

# Set default platforms if none specified
set_defaults() {
    if [[ "$BUILD_ALL" == true ]]; then
        BUILD_PLATFORMS=("${!PLATFORMS[@]}")
        
        # Platform-specific architecture defaults
        if [[ "${BUILD_PLATFORMS[*]}" == *"macos"* ]]; then
            BUILD_ARCHS+=("x64" "arm64")
        fi
        if [[ "${BUILD_PLATFORMS[*]}" == *"linux"* ]]; then
            BUILD_ARCHS+=("x64" "arm64")
        fi
        if [[ "${BUILD_PLATFORMS[*]}" == *"windows"* ]]; then
            BUILD_ARCHS+=("x64" "ia32")
        fi
    elif [[ ${#BUILD_PLATFORMS[@]} -eq 0 ]]; then
        # Default to current platform and architecture
        BUILD_PLATFORMS=("$(detect_current_platform)")
        BUILD_ARCHS=("$(detect_current_arch)")
    fi
    
    if [[ ${#BUILD_ARCHS[@]} -eq 0 ]]; then
        BUILD_ARCHS=("$(detect_current_arch)")
    fi
}

# Validate platforms and architectures
validate_targets() {
    for platform in "${BUILD_PLATFORMS[@]}"; do
        if [[ -z "${PLATFORMS[$platform]}" ]]; then
            echo -e "${RED}❌ Unsupported platform: $platform${NC}"
            echo -e "${YELLOW}Supported platforms: ${!PLATFORMS[*]}${NC}"
            exit 1
        fi
    done
    
    for arch in "${BUILD_ARCHS[@]}"; do
        if [[ -z "${ARCHITECTURES[$arch]}" ]]; then
            echo -e "${RED}❌ Unsupported architecture: $arch${NC}"
            echo -e "${YELLOW}Supported architectures: ${!ARCHITECTURES[*]}${NC}"
            exit 1
        fi
    done
}

# Clean build directory
clean_build() {
    if [[ "$CLEAN_BUILD" == true ]]; then
        echo -e "${YELLOW}🧹 Cleaning build directory...${NC}"
        rm -rf "$PROJECT_ROOT/dist"
        rm -rf "$PROJECT_ROOT/build"
        rm -rf "$PROJECT_ROOT/.vite"
        
        # Clean cache
        rm -rf "$PROJECT_ROOT/node_modules/.cache"
        
        echo -e "${GREEN}✅ Build directory cleaned${NC}"
    fi
}

# Check dependencies
check_dependencies() {
    echo -e "${YELLOW}🔍 Checking build dependencies...${NC}"
    
    # Check Node.js and npm
    if ! command -v node >/dev/null 2>&1; then
        echo -e "${RED}❌ Node.js is not installed${NC}"
        exit 1
    fi
    
    if ! command -v npm >/dev/null 2>&1; then
        echo -e "${RED}❌ npm is not installed${NC}"
        exit 1
    fi
    
    # Check if node_modules exists
    if [[ ! -d "$PROJECT_ROOT/node_modules" ]]; then
        echo -e "${YELLOW}📦 Installing dependencies...${NC}"
        cd "$PROJECT_ROOT"
        npm install
    fi
    
    # Check for electron-builder
    if ! npm list electron-builder >/dev/null 2>&1; then
        echo -e "${RED}❌ electron-builder is not installed${NC}"
        echo -e "${YELLOW}Installing electron-builder...${NC}"
        cd "$PROJECT_ROOT"
        npm install --save-dev electron-builder
    fi
    
    echo -e "${GREEN}✅ Dependencies check passed${NC}"
}

# Run quality checks
run_quality_checks() {
    cd "$PROJECT_ROOT"
    
    # Linting
    if [[ "$SKIP_LINT" != true ]]; then
        echo -e "${YELLOW}🔍 Running linting...${NC}"
        
        if npm run lint >/dev/null 2>&1; then
            echo -e "${GREEN}✅ Linting passed${NC}"
        elif [[ -f "package.json" ]] && grep -q "lint" package.json; then
            echo -e "${YELLOW}⚠️  Linting found issues (see output above)${NC}"
        else
            echo -e "${YELLOW}⚠️  No lint script found in package.json${NC}"
        fi
    fi
    
    # Type checking
    if [[ -f "tsconfig.json" ]]; then
        echo -e "${YELLOW}🔍 Running type checking...${NC}"
        
        if npx tsc --noEmit >/dev/null 2>&1; then
            echo -e "${GREEN}✅ Type checking passed${NC}"
        else
            echo -e "${YELLOW}⚠️  Type checking found issues${NC}"
            if [[ "$VERBOSE" == true ]]; then
                npx tsc --noEmit
            fi
        fi
    fi
    
    # Tests
    if [[ "$SKIP_TESTS" != true ]]; then
        echo -e "${YELLOW}🧪 Running tests...${NC}"
        
        if npm test >/dev/null 2>&1; then
            echo -e "${GREEN}✅ Tests passed${NC}"
        elif [[ -f "package.json" ]] && grep -q '"test"' package.json; then
            echo -e "${YELLOW}⚠️  Tests found issues${NC}"
            if [[ "$VERBOSE" == true ]]; then
                npm test
            fi
        else
            echo -e "${YELLOW}⚠️  No test script found in package.json${NC}"
        fi
    fi
}

# Prepare build
prepare_build() {
    echo -e "${YELLOW}🔧 Preparing build...${NC}"
    
    # Set environment variables
    export NODE_ENV="$BUILD_TYPE"
    export ELECTRON_IS_DEV=0
    
    if [[ "$BUILD_TYPE" == "production" ]]; then
        export ELECTRON_BUILDER_ALLOW_UNRESOLVED_DEPENDENCIES=true
    fi
    
    echo -e "${GREEN}✅ Build environment prepared${NC}"
}

# Build for specific platform and architecture
build_target() {
    local platform=$1
    local arch=$2
    
    echo -e "${PURPLE}🏗️  Building for $platform-$arch...${NC}"
    
    cd "$PROJECT_ROOT"
    
    # Set electron-builder flags
    local build_args=()
    
    case "$platform" in
        macos)
            build_args+=("--mac")
            case "$arch" in
                x64)
                    build_args+=("--x64")
                    ;;
                arm64)
                    build_args+=("--arm64")
                    ;;
            esac
            ;;
        linux)
            build_args+=("--linux")
            case "$arch" in
                x64)
                    build_args+=("--x64")
                    ;;
                arm64)
                    build_args+=("--arm64")
                    ;;
            esac
            ;;
        windows)
            build_args+=("--windows")
            case "$arch" in
                x64)
                    build_args+=("--x64")
                    ;;
                ia32)
                    build_args+=("--ia32")
                    ;;
                arm64)
                    build_args+=("--arm64")
                    ;;
            esac
            ;;
    esac
    
    # Additional build options
    if [[ "$VERBOSE" == true ]]; then
        build_args+=("--publish=never")
    fi
    
    # Run the build
    local build_exit=0
    if [[ "$VERBOSE" == true ]]; then
        npm run build && npm run package -- "${build_args[@]}" || build_exit=$?
    else
        npm run build >/dev/null 2>&1 && npm run package -- "${build_args[@]}" >/dev/null 2>&1 || build_exit=$?
    fi

    if [[ $build_exit -eq 0 ]]; then
        echo -e "${GREEN}Build successful for $platform-$arch${NC}"
    else
        echo -e "${RED}Build failed for $platform-$arch${NC}"
        return 1
    fi
}

# Generate build report
generate_build_report() {
    local report_file
    report_file="$PROJECT_ROOT/dist/build-report-$(date +%Y%m%d_%H%M%S).md"
    
    echo -e "${CYAN}📊 Generating build report...${NC}"
    
    cat > "$report_file" << EOF
# UnifiedSync Build Report

**Generated:** $(date)
**Build Type:** $BUILD_TYPE
**Platforms:** ${BUILD_PLATFORMS[*]}
**Architectures:** ${BUILD_ARCHS[*]}

## Build Artifacts

EOF
    
    # List build artifacts
    if [[ -d "$PROJECT_ROOT/dist" ]]; then
        find "$PROJECT_ROOT/dist" -type f \( -name "*.exe" -o -name "*.dmg" -o -name "*.AppImage" -o -name "*.deb" -o -name "*.rpm" -o -name "*.zip" \) | while read -r file; do
            local size
            size=$(du -h "$file" | cut -f1)
            echo "- $(basename "$file") ($size)" >> "$report_file"
        done
    fi
    
    cat >> "$report_file" << EOF

## Build Configuration

- Node.js: $(node --version)
- npm: $(npm --version)
- Platform: $(uname -s)
- Architecture: $(uname -m)
- Clean Build: $CLEAN_BUILD
- Skip Tests: $SKIP_TESTS
- Skip Lint: $SKIP_LINT

EOF
    
    echo -e "${GREEN}✅ Build report generated: $report_file${NC}"
}

# Main build function
main() {
    echo -e "${CYAN}🚀 UnifiedSync - Universal Builder${NC}"
    echo -e "${CYAN}=================================${NC}"
    echo
    
    parse_args "$@"
    set_defaults
    validate_targets
    
    # Show build plan
    echo -e "${BLUE}📋 Build Plan:${NC}"
    echo -e "  Platforms: ${BUILD_PLATFORMS[*]}"
    echo -e "  Architectures: ${BUILD_ARCHS[*]}"
    echo -e "  Build Type: $BUILD_TYPE"
    echo -e "  Clean Build: $CLEAN_BUILD"
    echo
    
    # Execute build pipeline
    check_dependencies
    clean_build
    run_quality_checks
    prepare_build
    
    # Build each target
    local failed_builds=0
    
    for platform in "${BUILD_PLATFORMS[@]}"; do
        for arch in "${BUILD_ARCHS[@]}"; do
            if ! build_target "$platform" "$arch"; then
                ((failed_builds++))
            fi
        done
    done
    
    # Generate report
    generate_build_report
    
    # Summary
    echo
    echo -e "${CYAN}📊 Build Summary${NC}"
    echo -e "${CYAN}================${NC}"
    
    if [[ $failed_builds -eq 0 ]]; then
        echo -e "${GREEN}🎉 All builds completed successfully!${NC}"
    else
        echo -e "${YELLOW}⚠️  $failed_builds build(s) failed${NC}"
    fi
    
    echo -e "${GREEN}📦 Build artifacts are in: $PROJECT_ROOT/dist${NC}"
    
    # Exit with error code if any builds failed
    [[ $failed_builds -eq 0 ]] || exit 1
}

# Run main function with all arguments
main "$@"