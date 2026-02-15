#!/bin/bash

# Navigate to the project root
cd "$(dirname "$0")"

echo "🚀 Starting Development Build Process..."

# 1. Install CocoaPods dependencies
echo "📦 Installing iOS dependencies..."
cd ios && pod install && cd ..

# 2. Run the iOS App
# This will automatically start the Metro Bundler in a new terminal window
echo "🛠 Building and launching the app on iOS Simulator..."
npx react-native run-ios

echo "✅ Build command sent. Check the new terminal window for Metro logs."