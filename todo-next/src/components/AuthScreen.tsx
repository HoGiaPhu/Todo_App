"use client";

import { useState } from "react";
import AlertBanner from "@/components/ui/AlertBanner";
import {
  loginAccount,
  registerAccount,
  saveAccountSession,
  validateAccountInput,
} from "@/services/accountService";

type AuthMode = "login" | "register";

function getAccountErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  return "Không thể xác thực tài khoản. Vui lòng thử lại.";
}

export default function AuthScreen() {
  const [mode, setMode] = useState<AuthMode>("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isRegister = mode === "register";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const validationError = validateAccountInput(username, password);
    if (validationError) {
      setError(validationError);
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const session = isRegister
        ? await registerAccount(username, password)
        : await loginAccount(username, password);

      saveAccountSession(session);
    } catch (err) {
      setError(getAccountErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-cream px-4 py-8">
      <div className="w-full max-w-sm rounded-xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5">
          <h1 className="text-2xl font-semibold text-stone-800">Todo List</h1>
          <p className="mt-1 text-sm text-stone-500">
            {isRegister
              ? "Tạo tài khoản để lưu công việc riêng của bạn."
              : "Đăng nhập để tiếp tục quản lý công việc."}
          </p>
        </div>

        {error && (
          <div className="mb-4">
            <AlertBanner message={error} onDismiss={() => setError(null)} />
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label
              htmlFor="username"
              className="mb-1 block text-sm font-medium text-stone-700"
            >
              Tên tài khoản
            </label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                if (error) setError(null);
              }}
              className="w-full rounded-lg border border-stone-300 px-3 py-2.5 text-stone-800 focus:border-earth-500 focus:outline-none focus:ring-2 focus:ring-earth-500/20"
              placeholder="vi_du: phu_dev"
              disabled={isSubmitting}
              autoComplete="username"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-1 block text-sm font-medium text-stone-700"
            >
              Mật khẩu
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError(null);
              }}
              className="w-full rounded-lg border border-stone-300 px-3 py-2.5 text-stone-800 focus:border-earth-500 focus:outline-none focus:ring-2 focus:ring-earth-500/20"
              placeholder="Tối thiểu 6 ký tự"
              disabled={isSubmitting}
              autoComplete={isRegister ? "new-password" : "current-password"}
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-lg bg-earth-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-earth-700 disabled:opacity-50"
          >
            {isSubmitting
              ? "Đang xử lý..."
              : isRegister
                ? "Đăng ký"
                : "Đăng nhập"}
          </button>
        </form>

        <button
          type="button"
          onClick={() => {
            setMode(isRegister ? "login" : "register");
            setError(null);
          }}
          className="mt-4 w-full rounded-lg px-3 py-2 text-sm text-earth-700 transition hover:bg-earth-100"
        >
          {isRegister
            ? "Đã có tài khoản? Đăng nhập"
            : "Chưa có tài khoản? Đăng ký nhanh"}
        </button>
      </div>
    </div>
  );
}
