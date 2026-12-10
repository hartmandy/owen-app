#!/usr/bin/env python3
import os
from PIL import Image, ImageOps

# Define icon sizes
ICON_SIZES = {
    'ios': 1024,  # iOS requires 1024x1024
    'android': 512,  # Android adaptive icon foreground
}

# Padding percentages for different platforms
PADDING_PERCENT = {
    'ios': 0.15,  # 15% padding for iOS
    'android': 0.25,  # 25% padding for Android adaptive icons
}

def create_padded_icon(input_path, output_path, size, padding_percent):
    """Create a padded version of the icon"""
    # Open the original image
    img = Image.open(input_path)
    
    # Convert to RGBA if not already
    if img.mode != 'RGBA':
        img = img.convert('RGBA')
    
    # Calculate the size for the content area (after padding)
    content_size = int(size * (1 - 2 * padding_percent))
    
    # Resize the image to fit within the content area while maintaining aspect ratio
    img.thumbnail((content_size, content_size), Image.Resampling.LANCZOS)
    
    # Create a new image with transparent background
    new_img = Image.new('RGBA', (size, size), (255, 255, 255, 0))
    
    # Calculate position to center the image
    x = (size - img.width) // 2
    y = (size - img.height) // 2
    
    # Paste the resized image onto the new image
    new_img.paste(img, (x, y), img)
    
    # Save the result
    new_img.save(output_path, 'PNG')
    print(f"Created: {output_path} ({size}x{size})")

def main():
    # Get the project root directory
    project_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    assets_dir = os.path.join(project_root, 'assets', 'images')
    
    # Input logo path
    input_logo = os.path.join(assets_dir, 'logo.png')
    
    if not os.path.exists(input_logo):
        print(f"Error: {input_logo} not found!")
        return
    
    # Create iOS icon
    ios_icon_path = os.path.join(assets_dir, 'logo.png')
    create_padded_icon(input_logo, ios_icon_path, ICON_SIZES['ios'], PADDING_PERCENT['ios'])
    
    # Create Android adaptive icon foreground
    android_icon_path = os.path.join(assets_dir, 'logo.png')
    create_padded_icon(input_logo, android_icon_path, ICON_SIZES['android'], PADDING_PERCENT['android'])
    
    print("\nApp icons generated successfully!")
    print("Next steps:")
    print("1. Update app.json to use the new icon files")
    print("2. Run 'npx expo prebuild' to regenerate native projects")

if __name__ == "__main__":
    main()