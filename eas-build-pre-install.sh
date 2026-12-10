#!/bin/bash

set -e

echo "🚀 Running EAS Build pre-install script..."

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo "❌ Error: package.json not found. Make sure script is run from project root."
    exit 1
fi

# Check if ios directory exists
if [ ! -d "ios" ]; then
    echo "❌ Error: ios directory not found."
    exit 1
fi

echo "📦 Installing CocoaPods dependencies..."

# Navigate to ios directory and install pods
cd ios

# Check if Podfile exists
if [ ! -f "Podfile" ]; then
    echo "❌ Error: Podfile not found in ios directory."
    exit 1
fi

# Install pods
if command -v pod >/dev/null 2>&1; then
    echo "✅ CocoaPods found, running pod install..."
    pod install --verbose
    echo "✅ CocoaPods installation completed successfully"
else
    echo "❌ Error: CocoaPods not found. It should be installed by EAS Build."
    exit 1
fi

# Go back to project root
cd ..

echo "🎉 EAS Build pre-install script completed successfully!"