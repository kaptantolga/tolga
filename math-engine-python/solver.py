"""A small, deterministic solver for one-variable linear equations."""

from __future__ import annotations

import math
import re
from dataclasses import dataclass


class EquationError(ValueError):
    """Raised when an equation is invalid or outside the supported scope."""


@dataclass(frozen=True)
class LinearValue:
    """Represents the affine expression coefficient * x + constant."""

    coefficient: float = 0.0
    constant: float = 0.0


@dataclass(frozen=True)
class Solution:
    kind: str
    variable: str
    message: str
    steps: tuple[str, ...]
    value: float | None = None
    left_value: float | None = None
    right_value: float | None = None
    verified: bool | None = None


_TOKEN_RE = re.compile(r"\s*(?:(\d+(?:\.\d*)?|\.\d+)|([a-zA-Z])|(\+|-|\*|/|\(|\)|=))")
_EPSILON = 1e-12


def _tokenize(text: str) -> list[tuple[str, str]]:
    tokens: list[tuple[str, str]] = []
    position = 0
    while position < len(text):
        if text[position].isspace():
            position += 1
            continue
        match = _TOKEN_RE.match(text, position)
        if not match:
            raise EquationError(f"Tanınmayan karakter: “{text[position]}”")
        position = match.end()
        if match.group(1) is not None:
            tokens.append(("number", match.group(1)))
        elif match.group(2) is not None:
            tokens.append(("variable", match.group(2).lower()))
        else:
            tokens.append((match.group(3), match.group(3)))
    return tokens


def _add(left: LinearValue, right: LinearValue) -> LinearValue:
    return LinearValue(left.coefficient + right.coefficient, left.constant + right.constant)


def _subtract(left: LinearValue, right: LinearValue) -> LinearValue:
    return LinearValue(left.coefficient - right.coefficient, left.constant - right.constant)


def _multiply(left: LinearValue, right: LinearValue) -> LinearValue:
    if left.coefficient != 0 and right.coefficient != 0:
        raise EquationError("Bu sürüm yalnızca doğrusal denklemleri çözer; değişkenler çarpılamaz.")
    return LinearValue(
        left.coefficient * right.constant + right.coefficient * left.constant,
        left.constant * right.constant,
    )


def _divide(left: LinearValue, right: LinearValue) -> LinearValue:
    if right.coefficient != 0:
        raise EquationError("Değişken içeren bir ifadeye bölme desteklenmiyor.")
    if right.constant == 0:
        raise EquationError("Sıfıra bölme yapılamaz.")
    return LinearValue(left.coefficient / right.constant, left.constant / right.constant)


class _Parser:
    def __init__(self, tokens: list[tuple[str, str]]) -> None:
        self.tokens = tokens
        self.position = 0

    def _peek(self) -> tuple[str, str] | None:
        if self.position >= len(self.tokens):
            return None
        return self.tokens[self.position]

    def _parse_primary(self) -> LinearValue:
        token = self._peek()
        if token is None:
            raise EquationError("İfade bekleniyordu.")

        kind, text = token
        if kind == "+":
            self.position += 1
            return self._parse_primary()
        if kind == "-":
            self.position += 1
            value = self._parse_primary()
            return LinearValue(-value.coefficient, -value.constant)
        if kind == "number":
            self.position += 1
            return LinearValue(constant=float(text))
        if kind == "variable":
            self.position += 1
            return LinearValue(coefficient=1.0)
        if kind == "(":
            self.position += 1
            value = self._parse_sum()
            if self._peek() is None or self._peek()[0] != ")":
                raise EquationError("Kapanmayan parantez var.")
            self.position += 1
            return value
        raise EquationError(f"İfade bekleniyordu; “{text}” bulundu.")

    @staticmethod
    def _starts_primary(token: tuple[str, str] | None) -> bool:
        return token is not None and token[0] in {"number", "variable", "("}

    def _parse_product(self) -> LinearValue:
        value = self._parse_primary()
        while (token := self._peek()) is not None:
            kind = token[0]
            if kind in {"*", "/"}:
                self.position += 1
                right = self._parse_primary()
                value = _multiply(value, right) if kind == "*" else _divide(value, right)
            elif self._starts_primary(token):
                # Supports implicit multiplication such as 2x and 3(x + 1).
                value = _multiply(value, self._parse_primary())
            else:
                break
        return value

    def _parse_sum(self) -> LinearValue:
        value = self._parse_product()
        while (token := self._peek()) is not None and token[0] in {"+", "-"}:
            operator = token[0]
            self.position += 1
            right = self._parse_product()
            value = _add(value, right) if operator == "+" else _subtract(value, right)
        return value

    def parse(self) -> LinearValue:
        result = self._parse_sum()
        if self.position < len(self.tokens):
            raise EquationError(f"Beklenmeyen ifade: “{self.tokens[self.position][1]}”.")
        return result


def _format_number(value: float) -> str:
    if value == 0 or abs(value) < _EPSILON:
        return "0"
    rounded = round(value, 10)
    if math.isclose(rounded, round(rounded), abs_tol=1e-10):
        return str(int(round(rounded)))
    return f"{rounded:.10f}".rstrip("0").rstrip(".")


def _format_linear(coefficient: float, constant: float, variable: str) -> str:
    parts: list[str] = []
    if not math.isclose(coefficient, 0, abs_tol=_EPSILON):
        magnitude = abs(coefficient)
        coefficient_text = "" if math.isclose(magnitude, 1, abs_tol=_EPSILON) else _format_number(magnitude)
        parts.append(("-" if coefficient < 0 else "") + coefficient_text + variable)
    if not math.isclose(constant, 0, abs_tol=_EPSILON) or not parts:
        magnitude_text = _format_number(abs(constant))
        if not parts:
            parts.append(("-" if constant < 0 else "") + magnitude_text)
        else:
            parts.append(("- " if constant < 0 else "+ ") + magnitude_text)
    return " ".join(parts)


def solve_linear_equation(text: str) -> Solution:
    """Solve a one-variable linear equation without AI or eval()."""
    if not isinstance(text, str) or not text.strip():
        raise EquationError("Bir denklem yaz. Örnek: 2x + 3 = 11")

    source = text.strip()
    tokens = _tokenize(source)
    variables = sorted({value for kind, value in tokens if kind == "variable"})
    if len(variables) > 1:
        raise EquationError("Bu sürüm bir seferde yalnızca tek değişken çözer.")

    equal_positions = [index for index, token in enumerate(tokens) if token[0] == "="]
    if len(equal_positions) != 1:
        raise EquationError("Denklemde tam olarak bir tane “=” işareti olmalı.")
    equal_position = equal_positions[0]
    left_tokens = tokens[:equal_position]
    right_tokens = tokens[equal_position + 1 :]
    if not left_tokens or not right_tokens:
        raise EquationError("“=” işaretinin iki tarafına da ifade yazılmalı.")

    left = _Parser(left_tokens).parse()
    right = _Parser(right_tokens).parse()
    variable = variables[0] if variables else "x"
    coefficient = left.coefficient - right.coefficient
    constant = right.constant - left.constant
    steps = [
        f"Denklem: {source}",
        f"Sol taraf: {_format_linear(left.coefficient, left.constant, variable)}",
        f"Sağ taraf: {_format_linear(right.coefficient, right.constant, variable)}",
        f"{_format_linear(coefficient, 0, variable)} = {_format_number(constant)}  (sabitleri sağa, değişkenli terimleri sola al)",
    ]

    if math.isclose(coefficient, 0, abs_tol=_EPSILON):
        if math.isclose(constant, 0, abs_tol=_EPSILON):
            return Solution(
                kind="infinite",
                variable=variable,
                message="Bu eşitlik her değer için doğru; sonsuz çözüm var.",
                steps=tuple(steps),
            )
        return Solution(
            kind="none",
            variable=variable,
            message="Bu eşitlik mümkün değil; çözüm yok.",
            steps=tuple(steps),
        )

    value = constant / coefficient
    left_value = left.coefficient * value + left.constant
    right_value = right.coefficient * value + right.constant
    verified = math.isclose(left_value, right_value, rel_tol=1e-9, abs_tol=1e-9)
    steps.append(f"{variable} = {_format_number(constant)} / {_format_number(coefficient)} = {_format_number(value)}")
    steps.append(
        f"Kontrol: sol taraf {_format_number(left_value)}, sağ taraf {_format_number(right_value)} — "
        f"{'eşit, sonuç doğrulandı.' if verified else 'eşit değil.'}"
    )
    return Solution(
        kind="one",
        variable=variable,
        message=f"{variable} = {_format_number(value)}",
        steps=tuple(steps),
        value=value,
        left_value=left_value,
        right_value=right_value,
        verified=verified,
    )
