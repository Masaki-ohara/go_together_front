import axios from "axios";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import API_BASE_URL from "../config/api";

export default function Login() {
  const { register, handleSubmit } = useForm();

  const onSubmit = async (data: any) => {
    try {
      const res = await axios.post(
        `${API_BASE_URL}/api/v1/auth/sign_in`,
        {
          email: data.email,
          password: data.password,
        },
        {
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
        },
      );

      const headers = res.headers;
      console.log("ログインAPIの画像URL:", res.data?.data?.image);

      if (headers["access-token"]) {
        localStorage.setItem("access-token", headers["access-token"]);
        localStorage.setItem("client", headers["client"]);
        localStorage.setItem("uid", headers["uid"]);

        // toast.success("ログインしました 🎉");
        // navigate("/");
        if (res.data && res.data.data && res.data.data.name) {
          localStorage.setItem("name", res.data.data.name);
        } else {
          localStorage.setItem("name", res.data.data.email);
        }

        // 👇【追加】プロフィール画像も同時に保存してヘッダーに即反映させる
        if (res.data && res.data.data && res.data.data.image) {
          localStorage.setItem("user-image", res.data.data.image);
        }

        toast.success("ログインしました 🎉");

        setTimeout(() => {
          window.location.href = "/";
        }, 1000);
      } else {
        console.error("認証ヘッダーがレスポンスに含まれていません", headers);
        toast.error("ログインは成功しましたが、認証情報を取得できませんでした");
      }
    } catch (error: any) {
      console.error("Login Status:", error.response?.status);

      console.error(
        "Login Error:",
        JSON.stringify(error.response?.data, null, 2),
      );

      if (error.response?.status === 401) {
        toast.error("メールアドレスかパスワードが違います");
      } else {
        toast.error("ログインに失敗しました");
      }
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-xl shadow-lg">
        <h1 className="text-2xl font-bold text-center text-gray-800">
          ログイン
        </h1>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label htmlFor="email">メールアドレス</label>
            <input
              type="email"
              {...register("email")}
              className="w-full px-3 py-2 mb-4 border rounded focus:ring-2 focus:ring-sky-500"
            />
          </div>
          <div>
            <label htmlFor="password">パスワード</label>
            <input
              type="password"
              {...register("password")}
              className="w-full px-3 py-2 mt-3 border rounded focus:ring-2 focus:ring-sky-500"
            />
          </div>

          <button
            type="submit"
            className="
            w-full
            h-12
            mt-6
            rounded-lg
            bg-sky-500
            text-white
            font-semibold
            text-base
            shadow-sm
            transition-colors
            hover:bg-sky-600
            disabled:bg-sky-300disabled:cursor-not-allowed
           "
          >
            ログイン
          </button>
        </form>
      </div>
    </div>
  );
}
