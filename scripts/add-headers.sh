#!/bin/bash
set -e

HEADER_FILE="scripts/license-header.txt"
MARKER="Copyright 2024 VaultPay Technologies"
EXTENSIONS="go cs kt cpp tsx ts"
EXCLUDE_DIRS="node_modules .git vendor bin obj dist build generated"
COUNT=0

if [ ! -f "${HEADER_FILE}" ]; then
    echo "Error: Header file not found at ${HEADER_FILE}"
    echo "Run this script from the project root directory."
    exit 1
fi

echo "VaultPay License Header Injector"
echo "================================"
echo ""
echo "Header file: ${HEADER_FILE}"
echo "Target extensions: ${EXTENSIONS}"
echo ""

build_exclude_args() {
    local args=""
    for dir in ${EXCLUDE_DIRS}; do
        args="${args} -not -path */${dir}/*"
    done
    echo "${args}"
}

EXCLUDE_ARGS=$(build_exclude_args)

for ext in ${EXTENSIONS}; do
    FOUND_FILES=$(eval find . -name "\"*.${ext}\"" ${EXCLUDE_ARGS} -type f 2>/dev/null || true)

    if [ -z "${FOUND_FILES}" ]; then
        continue
    fi

    echo "${FOUND_FILES}" | while IFS= read -r file; do
        if [ -z "${file}" ]; then
            continue
        fi

        if head -5 "${file}" | grep -q "${MARKER}"; then
            echo "  Skipping (already has header): ${file}"
            continue
        fi

        {
            echo "/*"
            while IFS= read -r line; do
                echo " * ${line}"
            done < "${HEADER_FILE}"
            echo " */"
            echo ""
            cat "${file}"
        } > "${file}.tmp"

        mv "${file}.tmp" "${file}"
        echo "  Adding header to: ${file}"
        COUNT=$((COUNT + 1))
    done
done

if [ "${COUNT}" -eq 0 ]; then
    echo "No files found needing license headers."
else
    echo ""
    echo "Headers added to ${COUNT} files."
fi

echo ""
echo "Done."
exit 0
