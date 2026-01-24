import random
import time
import hashlib
from typing import List, Dict


def generate_deterministic_seed(prompt: str, input_text: str) -> int:
    """Generate a deterministic seed from prompt and input."""
    combined = f"{prompt}:{input_text}"
    hash_val = hashlib.md5(combined.encode()).hexdigest()
    return int(hash_val[:8], 16)


def mock_llm_response(prompt: str, input_text: str) -> Dict:
    """
    Simulate an LLM response based on the prompt and input.
    Returns deterministic results based on the content.
    """
    seed = generate_deterministic_seed(prompt, input_text)
    random.seed(seed)

    # Simulate response latency (50-500ms)
    latency = random.randint(50, 500)

    # Simulate token count based on content length
    prompt_tokens = len(prompt.split()) * 1.3
    input_tokens = len(input_text.split()) * 1.3
    output_tokens = random.randint(50, 200)
    total_tokens = int(prompt_tokens + input_tokens + output_tokens)

    # Generate mock response based on prompt content
    response = generate_mock_output(prompt, input_text, seed)

    return {
        "response": response,
        "latency_ms": latency,
        "tokens": total_tokens,
        "prompt_tokens": int(prompt_tokens),
        "completion_tokens": output_tokens
    }


def generate_mock_output(prompt: str, input_text: str, seed: int) -> str:
    """Generate a mock output based on prompt analysis."""
    random.seed(seed)

    prompt_lower = prompt.lower()

    # Detect task type and generate appropriate response
    if "summarize" in prompt_lower:
        return f"Summary: {input_text[:100]}... This text discusses key points about the topic at hand."

    elif "list" in prompt_lower or "enumerate" in prompt_lower:
        items = ["First item based on analysis", "Second relevant point", "Third consideration", "Fourth element", "Fifth aspect"]
        count = random.randint(3, 5)
        return "\n".join(f"- {item}" for item in items[:count])

    elif "json" in prompt_lower:
        return '{"result": "processed", "status": "success", "data": {"key": "value"}}'

    elif "translate" in prompt_lower:
        return f"[Translated content]: {input_text}"

    elif "analyze" in prompt_lower:
        return f"Analysis of '{input_text[:50]}...':\n- Pattern identified: Type A\n- Confidence: High\n- Recommendations: Continue monitoring"

    elif "explain" in prompt_lower:
        return f"Explanation: The concept involves {input_text[:30]}... This works by establishing connections between components."

    elif "code" in prompt_lower or "function" in prompt_lower:
        return "```python\ndef example_function(param):\n    # Implementation\n    return processed_result\n```"

    else:
        # Generic response
        templates = [
            f"Based on the input, here is the response: {input_text[:50]}...",
            f"Processing complete. Result: The analysis of '{input_text[:30]}' yields positive indicators.",
            f"Output: Successfully processed the request regarding {input_text[:40]}.",
        ]
        return random.choice(templates)


def mock_llm_judge(prompt: str, response: str, expected: str) -> Dict:
    """
    Simulate LLM-as-judge evaluation.
    Compares response to expected output and returns evaluation metrics.
    """
    seed = generate_deterministic_seed(prompt, response + expected)
    random.seed(seed)

    # Calculate similarity score (simplified)
    response_words = set(response.lower().split())
    expected_words = set(expected.lower().split())

    if expected_words:
        overlap = len(response_words & expected_words)
        similarity = overlap / len(expected_words)
    else:
        similarity = 0.5

    # Format compliance check
    format_score = 0.7 + random.random() * 0.3
    if "json" in prompt.lower() and "{" in response:
        format_score = min(1.0, format_score + 0.2)
    if "list" in prompt.lower() and "-" in response:
        format_score = min(1.0, format_score + 0.2)

    # Hallucination score (inverse - lower is better)
    hallucination = max(0, 1 - similarity - random.random() * 0.2)

    # Task accuracy based on similarity and format
    accuracy = (similarity * 0.6 + format_score * 0.4)

    return {
        "format_compliance": round(format_score * 100, 1),
        "task_accuracy": round(accuracy * 100, 1),
        "hallucination_score": round(hallucination * 100, 1),
        "similarity": round(similarity * 100, 1)
    }


def batch_evaluate(prompt: str, inputs: List[str], expected_outputs: List[str]) -> Dict:
    """
    Run batch evaluation of a prompt against multiple inputs.
    """
    results = []
    total_tokens = 0
    total_latency = 0

    for input_text, expected in zip(inputs, expected_outputs):
        # Generate mock response
        llm_result = mock_llm_response(prompt, input_text)
        response = llm_result["response"]

        # Judge the response
        judge_result = mock_llm_judge(prompt, response, expected)

        results.append({
            "input": input_text,
            "expected": expected,
            "actual": response,
            "metrics": judge_result
        })

        total_tokens += llm_result["tokens"]
        total_latency += llm_result["latency_ms"]

    # Aggregate metrics
    n = len(results)
    if n > 0:
        avg_format = sum(r["metrics"]["format_compliance"] for r in results) / n
        avg_accuracy = sum(r["metrics"]["task_accuracy"] for r in results) / n
        avg_hallucination = sum(r["metrics"]["hallucination_score"] for r in results) / n
    else:
        avg_format = avg_accuracy = avg_hallucination = 0

    return {
        "results": results,
        "aggregate": {
            "format_compliance": round(avg_format, 1),
            "task_accuracy": round(avg_accuracy, 1),
            "hallucination_score": round(avg_hallucination, 1),
            "total_tokens": total_tokens,
            "avg_latency_ms": total_latency // max(n, 1)
        }
    }
