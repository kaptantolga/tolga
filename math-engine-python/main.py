from __future__ import annotations

import tkinter as tk
from tkinter import ttk

from solver import EquationError, Solution, solve_linear_equation


BG = "#0b0e0a"
CARD = "#141912"
CARD_DARK = "#10140f"
BORDER = "#303a2a"
TEXT = "#f2f5eb"
MUTED = "#9da895"
LIME = "#c5f56a"
ERROR_BG = "#281a17"
ERROR_FG = "#ffc1ad"


class MathSolverApp:
    def __init__(self, root: tk.Tk) -> None:
        self.root = root
        self.root.title("İlkel Matematik Motoru")
        self.root.geometry("820x760")
        self.root.minsize(620, 620)
        self.root.configure(bg=BG)

        self.style = ttk.Style(root)
        try:
            self.style.theme_use("clam")
        except tk.TclError:
            pass
        self.style.configure("TFrame", background=BG)
        self.style.configure("Card.TFrame", background=CARD)
        self.style.configure("TLabel", background=BG, foreground=TEXT, font=("Segoe UI", 10))
        self.style.configure("Card.TLabel", background=CARD, foreground=TEXT, font=("Segoe UI", 10))
        self.style.configure("Muted.TLabel", background=BG, foreground=MUTED, font=("Segoe UI", 10))
        self.style.configure("CardMuted.TLabel", background=CARD, foreground=MUTED, font=("Segoe UI", 9))
        self.style.configure("Eyebrow.TLabel", background=BG, foreground=LIME, font=("Consolas", 9, "bold"))
        self.style.configure("Title.TLabel", background=BG, foreground=TEXT, font=("Segoe UI", 30, "bold"))
        self.style.configure("Subtitle.TLabel", background=BG, foreground=LIME, font=("Segoe UI", 30, "bold"))
        self.style.configure("Section.TLabel", background=CARD, foreground=TEXT, font=("Segoe UI", 12, "bold"))
        self.style.configure("Step.TLabel", background=CARD_DARK, foreground="#d5ddce", font=("Consolas", 10), padding=(12, 10))
        self.style.configure("TEntry", fieldbackground="#090c08", foreground=TEXT, insertcolor=TEXT, padding=12, font=("Consolas", 16))
        self.style.configure("TButton", font=("Segoe UI", 9), padding=(10, 7), background="#20281b", foreground="#c5d0bb")
        self.style.map("TButton", background=[("active", "#2d3a22")], foreground=[("active", LIME)])
        self.style.configure("Solve.TButton", font=("Segoe UI", 11, "bold"), padding=(18, 11), background=LIME, foreground="#11150c")
        self.style.map("Solve.TButton", background=[("active", "#d6ff8c")], foreground=[("active", "#11150c")])

        self._build_layout()
        self.root.bind("<Return>", self._on_enter)
        self.root.after(120, self.solve)

    def _build_layout(self) -> None:
        outer = ttk.Frame(self.root, padding=(34, 22, 34, 18))
        outer.pack(fill="both", expand=True)

        top = ttk.Frame(outer)
        top.pack(fill="x")
        ttk.Label(top, text="∑  İLKEL / MATEMATİK", font=("Segoe UI", 10, "bold")).pack(side="left")
        ttk.Label(top, text="●  KLASİK ALGORİTMA · YAPAY ZEKÂ YOK", style="Eyebrow.TLabel").pack(side="right")
        ttk.Separator(outer).pack(fill="x", pady=(16, 24))

        ttk.Label(outer, text="01 · MATEMATİK MOTORU", style="Eyebrow.TLabel").pack(anchor="w")
        ttk.Label(outer, text="Denklemi ver.", style="Title.TLabel").pack(anchor="w", pady=(8, 0))
        ttk.Label(outer, text="Adım adım çözelim.", style="Subtitle.TLabel").pack(anchor="w")
        ttk.Label(
            outer,
            text="Açık cebir kurallarıyla çalışır. Denklem cihazından çıkmaz.",
            style="Muted.TLabel",
        ).pack(anchor="w", pady=(9, 22))

        card = ttk.Frame(outer, style="Card.TFrame", padding=22)
        card.pack(fill="both", expand=True)
        header = ttk.Frame(card, style="Card.TFrame")
        header.pack(fill="x", pady=(0, 20))
        ttk.Label(header, text="■  DOĞRUSAL DENKLEM ÇÖZÜCÜ", style="Section.TLabel").pack(side="left")
        ttk.Label(header, text="TARAYICISIZ · YEREL", style="CardMuted.TLabel").pack(side="right")
        ttk.Separator(card).pack(fill="x", pady=(0, 18))

        ttk.Label(card, text="Denklemini yaz", style="Card.TLabel", font=("Segoe UI", 10, "bold")).pack(anchor="w", pady=(0, 8))
        input_row = ttk.Frame(card, style="Card.TFrame")
        input_row.pack(fill="x")
        self.equation_var = tk.StringVar(value="2x + 3 = 11")
        self.entry = ttk.Entry(input_row, textvariable=self.equation_var)
        self.entry.pack(side="left", fill="x", expand=True)
        self.solve_button = ttk.Button(input_row, text="Çöz   ↗", style="Solve.TButton", command=self.solve)
        self.solve_button.pack(side="left", padx=(10, 0))

        ttk.Label(card, text="Tek değişkenli birinci derece denklemler · Enter ile çöz", style="CardMuted.TLabel").pack(anchor="w", pady=(8, 14))
        examples = ttk.Frame(card, style="Card.TFrame")
        examples.pack(fill="x", pady=(0, 17))
        ttk.Label(examples, text="DENE:", style="CardMuted.TLabel").pack(side="left", padx=(0, 8))
        for title, equation in (
            ("2x + 3 = 11", "2x + 3 = 11"),
            ("3(x − 2) = x + 4", "3(x - 2) = x + 4"),
            ("Sonsuz çözüm", "2x + 4 = 2(x + 2)"),
        ):
            ttk.Button(examples, text=title, command=lambda value=equation: self._load_example(value)).pack(side="left", padx=(0, 7))

        self.error_label = tk.Label(
            card,
            text="",
            justify="left",
            anchor="w",
            bg=ERROR_BG,
            fg=ERROR_FG,
            font=("Segoe UI", 10),
            padx=12,
            pady=10,
            wraplength=700,
        )
        self.error_label.pack(fill="x", pady=(0, 12))
        self.error_label.pack_forget()

        self.result_frame = ttk.Frame(card, style="Card.TFrame")
        self.result_frame.pack(fill="both", expand=True)
        self.result_header = ttk.Frame(self.result_frame, style="Card.TFrame")
        self.result_header.pack(fill="x", pady=(0, 11))
        ttk.Label(self.result_header, text="ÇÖZÜM ADIMLARI", style="Eyebrow.TLabel").pack(side="left")
        self.clear_button = ttk.Button(self.result_header, text="Temizle  ×", command=self.clear_result)
        self.clear_button.pack(side="right")
        self.steps_frame = ttk.Frame(self.result_frame, style="Card.TFrame")
        self.steps_frame.pack(fill="x")
        self.answer_label = tk.Label(
            self.result_frame,
            text="",
            anchor="w",
            bg="#1b2614",
            fg=LIME,
            font=("Segoe UI", 12, "bold"),
            padx=14,
            pady=13,
            highlightthickness=1,
            highlightbackground="#465832",
        )
        self.answer_label.pack(fill="x", pady=(10, 0))
        self.verification_label = ttk.Label(self.result_frame, text="", style="CardMuted.TLabel")
        self.verification_label.pack(anchor="w", pady=(8, 0))

        scope = ttk.Frame(outer)
        scope.pack(fill="x", pady=(16, 12))
        ttk.Label(scope, text="ℹ", foreground=LIME, font=("Segoe UI", 12, "bold")).pack(side="left", anchor="n", padx=(0, 9))
        ttk.Label(
            scope,
            text="Şimdilik tek değişkenli doğrusal denklemleri çözer. Desteklemediği bir ifadeyi tahmin ederek çözmek yerine açık hata verir.",
            style="Muted.TLabel",
            wraplength=690,
            justify="left",
        ).pack(side="left", fill="x", expand=True)

        ttk.Separator(outer).pack(fill="x", pady=(2, 10))
        footer = ttk.Frame(outer)
        footer.pack(fill="x")
        ttk.Label(footer, text="İLKEL MATEMATİK MOTORU  /  0.1.0", style="Muted.TLabel", font=("Consolas", 8)).pack(side="left")
        ttk.Label(footer, text="Algoritma tabanlı · İnternetsiz çalışır", style="Muted.TLabel", font=("Consolas", 8)).pack(side="right")

    def _load_example(self, equation: str) -> None:
        self.equation_var.set(equation)
        self.solve()

    def _on_enter(self, _event: tk.Event) -> str:
        self.solve()
        return "break"

    def _clear_steps(self) -> None:
        for child in self.steps_frame.winfo_children():
            child.destroy()

    def clear_result(self) -> None:
        self._clear_steps()
        self.answer_label.configure(text="")
        self.verification_label.configure(text="")
        self.error_label.pack_forget()
        self.entry.focus_set()

    def _show_error(self, message: str) -> None:
        self._clear_steps()
        self.answer_label.configure(text="")
        self.verification_label.configure(text="")
        self.error_label.configure(text=message)
        self.error_label.pack(fill="x", pady=(0, 12), before=self.result_frame)

    def _render_solution(self, solution: Solution) -> None:
        self._clear_steps()
        self.error_label.pack_forget()
        for index, step in enumerate(solution.steps, start=1):
            row = ttk.Frame(self.steps_frame, style="Card.TFrame")
            row.pack(fill="x", pady=3)
            ttk.Label(row, text=f"{index:02d}", style="CardMuted.TLabel", width=4).pack(side="left", padx=(3, 0))
            ttk.Label(row, text=step, style="Step.TLabel", wraplength=660, justify="left").pack(side="left", fill="x", expand=True)

        if solution.kind == "one":
            self.answer_label.configure(text=f"Bulunan değer     {solution.message}")
            check = "✓ Sonuç yerine koyularak doğrulandı." if solution.verified else "⚠ Doğrulama başarısız oldu."
            self.verification_label.configure(text=check)
        else:
            self.answer_label.configure(text=solution.message)
            self.verification_label.configure(text="")

    def solve(self) -> None:
        try:
            solution = solve_linear_equation(self.equation_var.get())
            self._render_solution(solution)
        except EquationError as error:
            self._show_error(str(error))


def main() -> None:
    root = tk.Tk()
    MathSolverApp(root)
    root.mainloop()


if __name__ == "__main__":
    main()
