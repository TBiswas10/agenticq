import re

FORBIDDEN_PATTERNS = [
    (r"\.shift\(\s*-\d+\s*\)", "Explicit negative shift (look-ahead)"),
    (r"\.iloc\[.*?\+", "Index stepping into the future"),
    (r"\.future\(\)", "Hallucinated prediction method"),
    (r"t\s*\+\s*[1-9]", "Relative pointer look-ahead indexing"),
    (r"close\s*\[.*?[+>]", "Direct close index arithmetic"),
    (r"\.shift\(\s*-1\s*\)", "Negative 1-bar shift (future peek)"),
]


def preflight_scan(generated_code: str) -> list[str]:
    warnings = []
    for pattern, desc in FORBIDDEN_PATTERNS:
        if re.search(pattern, generated_code):
            warnings.append(f"Look-ahead violation: {desc} (matched: {pattern})")
    return warnings
