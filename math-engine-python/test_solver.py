import unittest

from solver import EquationError, solve_linear_equation


class LinearEquationSolverTests(unittest.TestCase):
    def test_solves_and_verifies_basic_equation(self):
        result = solve_linear_equation("2x + 3 = 11")
        self.assertEqual(result.kind, "one")
        self.assertEqual(result.value, 4)
        self.assertTrue(result.verified)
        self.assertEqual(result.left_value, result.right_value)

    def test_parentheses_and_variable_on_both_sides(self):
        result = solve_linear_equation("3(x - 2) = x + 4")
        self.assertEqual(result.value, 5)

    def test_negative_and_decimal_coefficients(self):
        result = solve_linear_equation("-0.5x + 1 = 0")
        self.assertEqual(result.value, 2)

    def test_infinite_solutions(self):
        result = solve_linear_equation("2x + 4 = 2(x + 2)")
        self.assertEqual(result.kind, "infinite")

    def test_no_solution(self):
        result = solve_linear_equation("2x + 1 = 2x + 3")
        self.assertEqual(result.kind, "none")

    def test_rejects_nonlinear_equation(self):
        with self.assertRaisesRegex(EquationError, "doğrusal denklemleri"):
            solve_linear_equation("x * x = 4")

    def test_rejects_zero_division_and_multiple_variables(self):
        with self.assertRaisesRegex(EquationError, "Sıfıra bölme"):
            solve_linear_equation("x / 0 = 1")
        with self.assertRaisesRegex(EquationError, "tek değişken"):
            solve_linear_equation("x + y = 2")

    def test_rejects_invalid_equations(self):
        with self.assertRaisesRegex(EquationError, "bir tane"):
            solve_linear_equation("x + 1")
        with self.assertRaisesRegex(EquationError, "Tanınmayan karakter"):
            solve_linear_equation("x = @")


if __name__ == "__main__":
    unittest.main()
