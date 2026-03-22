#!/usr/bin/env python3
"""
Generate large Go source files for the bigmodule package.

Produces multiple handler_NNN.go files with realistic function bodies
for load testing and build pipeline validation. Default configuration
generates 60 files at ~10,000 lines each (~600,000 total LOC).
"""

import argparse
import os
import sys


FUNC_PREFIXES = [
    "ProcessTransaction",
    "ValidateInput",
    "HandleRequest",
    "ComputeBalance",
    "TransformPayload",
]

GO_IMPORTS = """\
import (
\t"fmt"
\t"strings"
\t"strconv"
\t"time"
\t"math"
)"""


def read_license_header(header_path):
    """Read license header file and wrap in Go block comment."""
    if not os.path.isfile(header_path):
        print(f"Warning: header file not found: {header_path}", file=sys.stderr)
        return ""
    with open(header_path, "r") as f:
        header_lines = f.read().rstrip("\n").split("\n")
    wrapped = ["/*"]
    for line in header_lines:
        if line.strip():
            wrapped.append(f" * {line}")
        else:
            wrapped.append(" *")
    wrapped.append(" */")
    return "\n".join(wrapped)


def generate_function_body(func_index):
    """Generate a realistic-looking Go function body (~100 lines)."""
    lines = []
    seed = func_index

    # Variable declarations
    lines.append(f'\tprefix := fmt.Sprintf("op_%d", {seed})')
    lines.append(f"\tcounter := {seed % 500}")
    lines.append(f"\tthreshold := {(seed * 7 + 13) % 1000}.{seed % 100:02d}")
    lines.append(f'\tlabel := "{FUNC_PREFIXES[seed % len(FUNC_PREFIXES)]}_{seed}"')
    lines.append("\tresults := make([]string, 0, 64)")
    lines.append("\tlookup := make(map[string]string)")
    lines.append(f"\tactive := {str(seed % 2 == 0).lower()}")
    lines.append(f"\ttimestamp := time.Now().UnixNano()")
    lines.append("")

    # Suppress unused variable warnings with usage
    lines.append("\t_ = timestamp")
    lines.append("")

    # String operations block
    lines.append(f'\tnormalized := strings.ToLower(strings.TrimSpace(prefix))')
    lines.append(f'\tif strings.Contains(normalized, "op") {{')
    lines.append(f'\t\tlookup["source"] = normalized')
    lines.append(f'\t\tlookup["version"] = strconv.Itoa(counter)')
    lines.append("\t}")
    lines.append("")

    # Conditional block
    lines.append(f"\tif counter > {seed % 200 + 50} {{")
    lines.append(f'\t\tresults = append(results, fmt.Sprintf("%s_high_%d", label, counter))')
    lines.append(f"\t\tcounter = counter / 2")
    lines.append(f"\t}} else if active {{")
    lines.append(f'\t\tresults = append(results, fmt.Sprintf("%s_active_%d", label, counter))')
    lines.append(f"\t\tcounter = counter + {seed % 10 + 1}")
    lines.append("\t} else {")
    lines.append(f'\t\tresults = append(results, fmt.Sprintf("%s_idle", label))')
    lines.append("\t}")
    lines.append("")

    # For loop over slice
    lines.append(f"\tfor idx, val := range results {{")
    lines.append(f'\t\tkey := fmt.Sprintf("item_%d", idx)')
    lines.append(f"\t\tlookup[key] = val")
    lines.append("\t}")
    lines.append("")

    # Counter loop with math
    lines.append(f"\tsum := 0.0")
    lines.append(f"\tfor j := 0; j < counter; j++ {{")
    lines.append(f"\t\tsum += math.Sqrt(float64(j+1)) * {(seed % 5) + 1}.{seed % 10}")
    lines.append(f"\t\tif sum > threshold {{")
    lines.append(f"\t\t\tbreak")
    lines.append(f"\t\t}}")
    lines.append(f"\t}}")
    lines.append("")

    # More string processing
    lines.append(f'\toutput := strings.Join(results, ",")')
    lines.append(f'\tif len(output) > {seed % 100 + 20} {{')
    lines.append(f'\t\toutput = output[:{seed % 100 + 20}]')
    lines.append(f"\t}}")
    lines.append("")

    # Map iteration
    lines.append(f"\tfor k, v := range lookup {{")
    lines.append(f'\t\tif strings.HasPrefix(k, "item") {{')
    lines.append(f'\t\t\tlookup[k] = strings.Replace(v, "_", "-", -1)')
    lines.append(f"\t\t}}")
    lines.append(f"\t}}")
    lines.append("")

    # Nested conditional
    lines.append(f"\tif len(lookup) > {seed % 3 + 2} && active {{")
    lines.append(f"\t\tfor i := 0; i < len(results); i++ {{")
    lines.append(f'\t\t\tresults[i] = fmt.Sprintf("[%d] %s", i, results[i])')
    lines.append(f"\t\t}}")
    lines.append(f'\t\toutput = strings.Join(results, " | ")')
    lines.append(f"\t}}")
    lines.append("")

    # Second math block
    lines.append(f"\tdelta := math.Abs(sum - float64(counter))")
    lines.append(f"\tscaled := delta * {(seed % 9) + 1}.{seed % 100:02d}")
    lines.append(f'\tratio := fmt.Sprintf("%.4f", scaled)')
    lines.append("")

    # Final processing
    lines.append(f'\tfinalResult := fmt.Sprintf("%s|%s|%s", prefix, output, ratio)')
    lines.append(f"\tif len(finalResult) == 0 {{")
    lines.append(f'\t\tfinalResult = "empty"')
    lines.append(f"\t}}")
    lines.append("")

    # Additional variable usage to pad lines and look realistic
    lines.append(f"\t_ = normalized")
    lines.append(f"\t_ = label")
    lines.append(f"\t_ = threshold")
    lines.append(f"\t_ = scaled")
    lines.append("")

    # Conversion and formatting
    lines.append(f'\tencoded := fmt.Sprintf("%s_%s_%d", prefix, strconv.Itoa(counter), len(lookup))')
    lines.append(f"\tif len(encoded) > {seed % 50 + 30} {{")
    lines.append(f'\t\tencoded = encoded[:{seed % 50 + 30}] + "..."')
    lines.append(f"\t}}")
    lines.append("")

    # Time-based branch
    lines.append(f"\telapsed := time.Since(time.Unix(timestamp/1e9, 0))")
    lines.append(f"\tif elapsed.Seconds() > {(seed % 10) + 1}.0 {{")
    lines.append(f'\t\tencoded = fmt.Sprintf("timeout_%s", encoded)')
    lines.append(f"\t}}")
    lines.append("")

    # Additional slice operations
    lines.append(f"\tparts := strings.Split(output, \",\")")
    lines.append(f"\tfor pi := range parts {{")
    lines.append(f'\t\tparts[pi] = strings.TrimSpace(parts[pi])')
    lines.append(f"\t}}")
    lines.append(f'\tjoined := strings.Join(parts, ";")')
    lines.append("")

    # Return
    lines.append(f"\t_ = joined")
    lines.append(f"\t_ = encoded")
    lines.append(f"\treturn finalResult")

    return lines


def generate_file(file_index, num_files, funcs_per_file, header_block):
    """Generate a single Go handler file."""
    lines = []

    if header_block:
        lines.append(header_block)
        lines.append("")

    lines.append("package bigmodule")
    lines.append("")
    lines.append(GO_IMPORTS)
    lines.append("")

    global_func_offset = (file_index - 1) * funcs_per_file

    for f in range(funcs_per_file):
        func_num = global_func_offset + f + 1
        prefix = FUNC_PREFIXES[func_num % len(FUNC_PREFIXES)]
        func_name = f"{prefix}_{func_num:04d}"

        lines.append(f"func {func_name}(input string) string {{")
        body = generate_function_body(func_num)
        lines.extend(body)
        lines.append("}")
        lines.append("")

    return lines


def main():
    parser = argparse.ArgumentParser(
        description="Generate large Go source files for bigmodule package"
    )
    parser.add_argument(
        "--output-dir",
        default="generated/bigmodule",
        help="Output directory (default: generated/bigmodule)",
    )
    parser.add_argument(
        "--files",
        type=int,
        default=60,
        help="Number of Go files to generate (default: 60)",
    )
    parser.add_argument(
        "--lines-per-file",
        type=int,
        default=10000,
        help="Target lines per file (default: 10000)",
    )
    parser.add_argument(
        "--header",
        default="scripts/license-header.txt",
        help="Path to license header file (default: scripts/license-header.txt)",
    )
    args = parser.parse_args()

    os.makedirs(args.output_dir, exist_ok=True)

    header_block = read_license_header(args.header)

    # Calculate functions per file to hit target line count
    # Each function body is ~93 lines + signature + blank = ~96 lines
    lines_per_func = 96
    funcs_per_file = max(1, args.lines_per_file // lines_per_func)

    total_lines = 0

    for i in range(1, args.files + 1):
        filename = f"handler_{i:03d}.go"
        filepath = os.path.join(args.output_dir, filename)

        print(
            f"Generating {filename} ({i}/{args.files})...",
            file=sys.stderr,
        )

        file_lines = generate_file(i, args.files, funcs_per_file, header_block)

        with open(filepath, "w") as f:
            f.write("\n".join(file_lines))

        total_lines += len(file_lines)

    print(f"Total lines generated: {total_lines}", file=sys.stderr)
    print(
        f"Generated {args.files} files in {args.output_dir}",
        file=sys.stderr,
    )


if __name__ == "__main__":
    main()
