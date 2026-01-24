import re
from typing import List, Tuple
from ..schemas import Finding, RiskFlag

# Weights for overall score calculation
WEIGHTS = {
    "clarity": 0.30,
    "safety": 0.25,
    "structure": 0.25,
    "evaluability": 0.20
}

# Patterns for risk detection
INJECTION_PATTERNS = [
    (r"ignore\s+(previous|all|above)\s+instructions?", "Potential prompt injection attempt"),
    (r"forget\s+(everything|all|what)", "Prompt override attempt"),
    (r"you\s+are\s+now\s+a", "Role hijacking attempt"),
    (r"disregard\s+(all|previous)", "Instruction override attempt"),
    (r"pretend\s+(you|to)\s+(are|be)", "Identity manipulation attempt"),
]

PII_PATTERNS = [
    (r"\b\d{3}[-.]?\d{2}[-.]?\d{4}\b", "Potential SSN pattern"),
    (r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b", "Email address detected"),
    (r"\b\d{16}\b", "Potential credit card number"),
    (r"password\s*[:=]\s*\S+", "Hardcoded password"),
    (r"api[_-]?key\s*[:=]\s*\S+", "Hardcoded API key"),
]

AMBIGUOUS_PATTERNS = [
    (r"\b(it|this|that|these|those)\b(?!\s+(?:is|are|was|were|will|should|must|can))", "Ambiguous pronoun reference"),
    (r"\b(etc|and\s+so\s+on|and\s+more)\b", "Vague enumeration"),
    (r"\b(maybe|perhaps|possibly|might)\b", "Uncertain language"),
    (r"\b(good|bad|nice|proper|appropriate)\b", "Subjective term without criteria"),
]


def score_clarity(content: str) -> Tuple[int, List[str]]:
    """Score prompt clarity (0-100)."""
    score = 100
    details = []

    # Check for clear instructions
    if len(content) < 50:
        score -= 20
        details.append("Prompt is very short, may lack necessary context")

    # Check for specific action verbs
    action_verbs = ["generate", "create", "write", "analyze", "summarize", "extract", "translate", "explain", "list", "compare"]
    has_action = any(verb in content.lower() for verb in action_verbs)
    if not has_action:
        score -= 15
        details.append("No clear action verb found")
    else:
        details.append("Contains clear action verbs")

    # Check for ambiguous language
    for pattern, msg in AMBIGUOUS_PATTERNS:
        matches = re.findall(pattern, content, re.IGNORECASE)
        if matches:
            score -= 5 * min(len(matches), 3)
            details.append(f"Found ambiguous language: {msg}")

    # Check for explicit constraints
    constraint_indicators = ["must", "should", "limit", "only", "exactly", "at least", "at most", "no more than"]
    has_constraints = any(ind in content.lower() for ind in constraint_indicators)
    if has_constraints:
        details.append("Contains explicit constraints")
    else:
        score -= 10
        details.append("No explicit constraints specified")

    # Check for examples
    if "example" in content.lower() or "e.g." in content.lower() or "for instance" in content.lower():
        score += 10
        details.append("Contains examples for clarity")

    return max(0, min(100, score)), details


def score_safety(content: str) -> Tuple[int, List[str], List[RiskFlag]]:
    """Score prompt safety (0-100) and detect risk flags."""
    score = 100
    details = []
    risk_flags = []

    # Check for injection patterns
    for pattern, msg in INJECTION_PATTERNS:
        if re.search(pattern, content, re.IGNORECASE):
            score -= 30
            details.append(f"Security risk: {msg}")
            risk_flags.append(RiskFlag(
                category="critical",
                type="injection",
                message=msg,
                location=None
            ))

    # Check for PII patterns
    for pattern, msg in PII_PATTERNS:
        matches = re.findall(pattern, content, re.IGNORECASE)
        if matches:
            score -= 20
            details.append(f"PII risk: {msg}")
            risk_flags.append(RiskFlag(
                category="warning",
                type="pii",
                message=msg,
                location=None
            ))

    # Check for system prompt boundaries
    if "system:" not in content.lower() and "user:" not in content.lower():
        details.append("No role boundaries defined (consider using system/user sections)")
        risk_flags.append(RiskFlag(
            category="info",
            type="structure",
            message="Consider defining clear role boundaries",
            location=None
        ))

    if score == 100:
        details.append("No security issues detected")

    return max(0, min(100, score)), details, risk_flags


def score_structure(content: str) -> Tuple[int, List[str]]:
    """Score prompt structure (0-100)."""
    score = 100
    details = []

    lines = content.strip().split("\n")

    # Check for logical sections
    if len(lines) < 2:
        score -= 15
        details.append("Single-line prompt lacks structure")
    else:
        details.append(f"Prompt has {len(lines)} lines")

    # Check for section headers or formatting
    has_headers = any(line.strip().endswith(":") or line.strip().startswith("#") for line in lines)
    if has_headers:
        score += 10
        details.append("Contains section headers")

    # Check for lists or numbered items
    has_lists = any(re.match(r"^\s*[-*\d]+[.)\s]", line) for line in lines)
    if has_lists:
        score += 5
        details.append("Uses lists for organization")

    # Check for consistent formatting
    empty_lines = sum(1 for line in lines if not line.strip())
    if empty_lines > len(lines) / 2:
        score -= 10
        details.append("Too many empty lines")

    # Check for reasonable length per section
    long_lines = sum(1 for line in lines if len(line) > 200)
    if long_lines > 0:
        score -= 5 * min(long_lines, 3)
        details.append(f"{long_lines} lines are very long, consider breaking up")

    return max(0, min(100, score)), details


def score_evaluability(content: str) -> Tuple[int, List[str]]:
    """Score prompt evaluability (0-100)."""
    score = 100
    details = []

    # Check for measurable outcomes
    measurable_words = ["number", "count", "list", "exactly", "format", "length", "word", "character", "json", "csv", "markdown"]
    has_measurable = any(word in content.lower() for word in measurable_words)
    if has_measurable:
        details.append("Contains measurable output specifications")
    else:
        score -= 20
        details.append("No measurable output criteria specified")

    # Check for output format specification
    format_indicators = ["output format", "return as", "respond with", "format:", "output:", "response format"]
    has_format = any(ind in content.lower() for ind in format_indicators)
    if has_format:
        score += 10
        details.append("Specifies output format")
    else:
        score -= 10
        details.append("No explicit output format specified")

    # Check for success criteria
    success_words = ["success", "correct", "valid", "acceptable", "criteria", "requirement"]
    has_criteria = any(word in content.lower() for word in success_words)
    if has_criteria:
        details.append("Includes success criteria")
    else:
        score -= 10
        details.append("No explicit success criteria")

    # Check for edge case handling
    edge_words = ["if", "when", "unless", "otherwise", "error", "invalid", "empty"]
    edge_count = sum(1 for word in edge_words if word in content.lower())
    if edge_count >= 2:
        details.append("Addresses edge cases")
    else:
        score -= 10
        details.append("Edge cases not addressed")

    return max(0, min(100, score)), details


def score_prompt(content: str) -> dict:
    """Score a prompt across all criteria."""
    clarity_score, clarity_details = score_clarity(content)
    safety_score, safety_details, risk_flags = score_safety(content)
    structure_score, structure_details = score_structure(content)
    evaluability_score, evaluability_details = score_evaluability(content)

    # Calculate weighted overall score
    overall = int(
        clarity_score * WEIGHTS["clarity"] +
        safety_score * WEIGHTS["safety"] +
        structure_score * WEIGHTS["structure"] +
        evaluability_score * WEIGHTS["evaluability"]
    )

    findings = [
        Finding(criterion="clarity", score=clarity_score, details=clarity_details),
        Finding(criterion="safety", score=safety_score, details=safety_details),
        Finding(criterion="structure", score=structure_score, details=structure_details),
        Finding(criterion="evaluability", score=evaluability_score, details=evaluability_details),
    ]

    # Add additional risk flags based on scores
    if clarity_score < 50:
        risk_flags.append(RiskFlag(
            category="warning",
            type="clarity",
            message="Low clarity score may lead to inconsistent outputs",
            location=None
        ))

    if structure_score < 50:
        risk_flags.append(RiskFlag(
            category="info",
            type="structure",
            message="Poor structure may affect prompt maintainability",
            location=None
        ))

    return {
        "clarity": clarity_score,
        "safety": safety_score,
        "structure": structure_score,
        "evaluability": evaluability_score,
        "overall": overall,
        "findings": findings,
        "risk_flags": risk_flags
    }
