import re
from typing import List, Dict
from difflib import unified_diff


def generate_improvements(content: str) -> List[Dict]:
    """Analyze prompt and generate specific improvements."""
    improvements = []

    # Check for missing action verb
    action_verbs = ["generate", "create", "write", "analyze", "summarize", "extract", "translate", "explain", "list", "compare"]
    has_action = any(verb in content.lower() for verb in action_verbs)
    if not has_action:
        improvements.append({
            "type": "add_action",
            "rationale": "Added clear action verb for explicit instruction",
            "location": "start"
        })

    # Check for missing output format
    format_indicators = ["output format", "return as", "respond with", "format:", "output:"]
    has_format = any(ind in content.lower() for ind in format_indicators)
    if not has_format:
        improvements.append({
            "type": "add_format",
            "rationale": "Added output format specification for consistent responses",
            "location": "end"
        })

    # Check for missing constraints
    constraint_indicators = ["must", "should", "limit", "only", "exactly"]
    has_constraints = any(ind in content.lower() for ind in constraint_indicators)
    if not has_constraints:
        improvements.append({
            "type": "add_constraints",
            "rationale": "Added explicit constraints to prevent scope creep",
            "location": "middle"
        })

    # Check for ambiguous terms
    ambiguous_terms = re.findall(r"\b(it|this|that|good|bad|proper|appropriate)\b", content, re.IGNORECASE)
    if ambiguous_terms:
        improvements.append({
            "type": "clarify_terms",
            "rationale": f"Replaced ambiguous terms ({', '.join(set(ambiguous_terms[:3]))}) with specific language",
            "location": "inline"
        })

    # Check for missing examples
    if "example" not in content.lower() and "e.g." not in content.lower():
        improvements.append({
            "type": "add_example",
            "rationale": "Added example to clarify expected output format",
            "location": "end"
        })

    return improvements


def apply_improvements(content: str, improvements: List[Dict]) -> str:
    """Apply improvements to generate improved prompt."""
    lines = content.strip().split("\n")
    improved_lines = lines.copy()
    additions = []

    for improvement in improvements:
        imp_type = improvement["type"]

        if imp_type == "add_action" and improvement["location"] == "start":
            if improved_lines and not any(v in improved_lines[0].lower() for v in ["generate", "create", "write", "analyze"]):
                # Prepend task instruction
                improved_lines.insert(0, "Task: Complete the following instruction carefully.\n")

        elif imp_type == "add_format":
            additions.append("\nOutput Format: Provide a clear, structured response.")

        elif imp_type == "add_constraints":
            additions.append("\nConstraints:\n- Stay focused on the specific task\n- Be concise and relevant")

        elif imp_type == "clarify_terms":
            # Replace common ambiguous terms
            improved_text = "\n".join(improved_lines)
            improved_text = re.sub(r"\bit\b", "the result", improved_text, count=1, flags=re.IGNORECASE)
            improved_text = re.sub(r"\bgood\b", "high-quality", improved_text, flags=re.IGNORECASE)
            improved_text = re.sub(r"\bbad\b", "low-quality", improved_text, flags=re.IGNORECASE)
            improved_text = re.sub(r"\bproper\b", "correctly formatted", improved_text, flags=re.IGNORECASE)
            improved_lines = improved_text.split("\n")

        elif imp_type == "add_example":
            additions.append("\nExample:\nInput: [sample input]\nOutput: [expected output format]")

    result = "\n".join(improved_lines)
    for addition in additions:
        result += addition

    return result


def generate_diff(original: str, improved: str) -> List[Dict]:
    """Generate a diff between original and improved prompts."""
    original_lines = original.split("\n")
    improved_lines = improved.split("\n")

    diff = list(unified_diff(original_lines, improved_lines, lineterm=""))

    changes = []
    for i, line in enumerate(diff):
        if line.startswith("+") and not line.startswith("+++"):
            changes.append({
                "type": "addition",
                "line": i,
                "content": line[1:]
            })
        elif line.startswith("-") and not line.startswith("---"):
            changes.append({
                "type": "removal",
                "line": i,
                "content": line[1:]
            })

    return changes


def rewrite_prompt(content: str) -> Dict:
    """Generate an improved version of the prompt with diff and rationale."""
    improvements = generate_improvements(content)
    improved = apply_improvements(content, improvements)
    changes = generate_diff(content, improved)

    rationale = [imp["rationale"] for imp in improvements]

    if not rationale:
        rationale = ["Prompt already follows best practices"]

    return {
        "improved_prompt": improved,
        "diff": {
            "original": content,
            "improved": improved,
            "changes": changes
        },
        "rationale": rationale
    }
