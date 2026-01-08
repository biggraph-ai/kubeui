#!/bin/bash
set -euo pipefail

###### temp script ##################################

# Set the current date and default app name
CURRENT_DATE=$(date +%d-%m-%Y)
# APP_NAME=${APP_NAME:-"myapp"}
FILE_NAME="${APP_NAME}_${CURRENT_DATE}-baseImage.txt"
echo "FILE_NAME=${FILE_NAME}" >> $GITHUB_ENV
touch "$FILE_NAME"

# Path to the Dockerfile
cd ..
DOCKERFILE_PATH="./Dockerfile"
if [ ! -f "$DOCKERFILE_PATH" ]; then
  echo "Dockerfile not found"
  exit 1
fi

# Extract all base images, ignoring AS stages
BASE_IMAGES=$(grep -E "^FROM[[:space:]]+" "$DOCKERFILE_PATH" | sed -E 's/^FROM[[:space:]]+([^ ]+).*/\1/')

if [ -z "$BASE_IMAGES" ]; then
  echo "No base images found in the Dockerfile."
  exit 1
fi

echo "Base images found:"
echo "$BASE_IMAGES"

# Login to container registry
echo "${JFROG_PASSWORD}" | docker login -u "${JFROG_USERNAME}" --password-stdin "${IMAGE_REGISTRY}"

# Install Veracode CLI
curl -fsS https://tools.veracode.com/veracode-cli/install | sh

# Set Veracode credentials
export VERACODE_API_KEY_ID="${VERACODE_API_KEY_ID}"
export VERACODE_API_KEY_SECRET="${VERACODE_API_KEY_SECRET}"

# Loop through and scan each image
for IMAGE in $BASE_IMAGES; do
  echo "===================================================" >> "$FILE_NAME"
  echo "Veracode Scan for Image: $IMAGE" >> "$FILE_NAME"
  echo "Started at: $(date)" >> "$FILE_NAME"
  echo "===================================================" >> "$FILE_NAME"

  ./veracode scan --source "$IMAGE" --type image --format table >> "$FILE_NAME" || {
    echo "Scan failed for $IMAGE" >> "$FILE_NAME"
  }

  echo -e "\n\n" >> "$FILE_NAME"
done

echo "All scans complete. Results saved to $FILE_NAME"
