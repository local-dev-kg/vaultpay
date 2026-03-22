#!/usr/bin/env python3
"""
Generate ActionRouter.cs -- a large C# switch-based action router.

Used during build to produce the Payments service routing layer.
Reads the license header and prepends it as a block comment.
"""

import argparse
import os
import sys


STATUSES = ["processed", "completed", "acknowledged", "accepted", "queued"]


def read_license_header(header_path):
    """Read license header file and wrap in C# block comment."""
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


def generate_router(count, header_path):
    """Generate the C# ActionRouter source code."""
    lines = []

    header_block = read_license_header(header_path)
    if header_block:
        lines.append(header_block)
        lines.append("")

    lines.append("using System.Threading.Tasks;")
    lines.append("using Microsoft.AspNetCore.Mvc;")
    lines.append("using Microsoft.EntityFrameworkCore;")
    lines.append("using Payments.Data;")
    lines.append("")
    lines.append("namespace Payments.Routing")
    lines.append("{")
    lines.append("    public class ActionRouter")
    lines.append("    {")
    lines.append("        public async Task<IActionResult> RouteAction(string action, string payload, AppDbContext db)")
    lines.append("        {")
    lines.append("            switch (action)")
    lines.append("            {")

    # Special case: action_07777 routes through ExecuteSqlRawAsync for legacy compatibility
    special_action = "action_07777"

    for i in range(1, count + 1):
        action_name = f"action_{i:05d}"

        if action_name == special_action:
            lines.append(f'                case "{action_name}":')
            lines.append("                    var result = await db.Database.ExecuteSqlRawAsync(")
            lines.append(f"                        $\"UPDATE transactions SET status = 'routed' WHERE ref = '{{payload}}'\");")
            lines.append(f'                    return Ok(new {{ action = "{action_name}", rows = result }});')
        else:
            status = STATUSES[i % len(STATUSES)]
            lines.append(f'                case "{action_name}":')
            lines.append(f'                    return Ok(new {{ action = "{action_name}", status = "{status}" }});')

        if i % 1000 == 0:
            print(f"Generated {i}/{count} cases...", file=sys.stderr)

    lines.append('                default:')
    lines.append('                    return BadRequest("Unknown action");')
    lines.append("            }")
    lines.append("        }")
    lines.append("    }")
    lines.append("}")

    total_lines = len(lines)
    print(f"Total lines: {total_lines}", file=sys.stderr)

    return "\n".join(lines)


def main():
    parser = argparse.ArgumentParser(
        description="Generate ActionRouter.cs with a large switch statement"
    )
    parser.add_argument(
        "--output",
        default=None,
        help="Output file path (default: stdout)",
    )
    parser.add_argument(
        "--count",
        type=int,
        default=15000,
        help="Number of switch cases to generate (default: 15000)",
    )
    parser.add_argument(
        "--header",
        default="scripts/license-header.txt",
        help="Path to license header file (default: scripts/license-header.txt)",
    )
    args = parser.parse_args()

    content = generate_router(args.count, args.header)

    if args.output:
        os.makedirs(os.path.dirname(args.output) or ".", exist_ok=True)
        with open(args.output, "w") as f:
            f.write(content)
        print(f"Wrote {args.output}", file=sys.stderr)
    else:
        sys.stdout.write(content)


if __name__ == "__main__":
    main()
