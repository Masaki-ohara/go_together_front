import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API_BASE_URL from "../../config/api";

export default function Deadline() {
  const { groupId } = useParams<{ groupId: string }>(); // 💡 URLから :groupId を取得
  const navigate = useNavigate();
  const [deadline, setDeadline] = useState("");
  const [isOwner, setIsOwner] = useState(false);
  const [loading, setLoading] = useState(true);

  const clickBack = () => navigate(`/groups/${groupId}/plans`);

  useEffect(() => {
    if (!groupId) return;

    const fetchGroup = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/v1/groups/${groupId}`, {
          headers: {
            "access-token": localStorage.getItem("access-token") || "",
            client: localStorage.getItem("client") || "",
            uid: localStorage.getItem("uid") || "",
          },
        });

        if (!res.ok) {
          alert("グループ情報を取得できませんでした。");
          navigate(`/groups/${groupId}/plans`);
          return;
        }

        const data = await res.json();

        // 作成者判定
        const owner = Boolean(data.is_owner);
        setIsOwner(owner);

        if (!owner) {
          alert("投票期限を設定できるのはグループ作成者のみです。");
          navigate(`/groups/${groupId}/plans`);
          return;
        }

        // 期限が設定済みなら入力欄に表示
        if (data.deadline) {
          const date = new Date(data.deadline);

          const year = date.getFullYear();
          const month = String(date.getMonth() + 1).padStart(2, "0");
          const day = String(date.getDate()).padStart(2, "0");
          const hours = String(date.getHours()).padStart(2, "0");
          const minutes = String(date.getMinutes()).padStart(2, "0");

          setDeadline(`${year}-${month}-${day}T${hours}:${minutes}`);
        }
      } catch (err) {
        console.error("グループ情報の取得に失敗しました", err);
      } finally {
        setLoading(false);
      }
    };

    fetchGroup();
  }, [groupId, navigate]);

  // 決定ボタンを押したときの処理（ここから関数がスタート）
  const handleSetDeadline = async () => {
    if (deadline && new Date(deadline) < new Date()) {
      alert("過去の日時は設定できません。");
      return;
    }

    if (!deadline) {
      alert("期限を選択してください。");
      return;
    }

    try {
      // 📡 RailsのGroup更新API（PUT /api/v1/groups/:id）を叩く
      const res = await fetch(`${API_BASE_URL}/api/v1/groups/${groupId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "access-token": localStorage.getItem("access-token") || "",
          client: localStorage.getItem("client") || "",
          uid: localStorage.getItem("uid") || "",
        },
        body: JSON.stringify({
          group: {
            deadline: new Date(deadline).toISOString(), // 👈 選択した日付を送信
          },
        }),
      });

      if (!res.ok) {
        alert("期限の設定に失敗しました。");
        return;
      }

      alert(`投票期限を ${deadline} に設定しました！`);

      // 🚀 設定が終わったら、プランリスト画面に戻す
      navigate(`/groups/${groupId}/plans`);
    } catch (err) {
      console.error(err);
      alert("通信エラーが発生しました。");
    }
  };
  // 日本時間の今日の日付（YYYY-MM-DD）を取得
  const today = new Date()
    .toLocaleString("sv-SE")
    .replace(" ", "T")
    .slice(0, 16);

  if (loading || !isOwner) {
    return <div className="p-6 text-gray-500">読み込み中...</div>;
  }

  return (
    <div className="flex flex-col items-center justify-center h-screen">
      <h1 className="text-2xl font-bold mb-4">投票期限設定</h1>
      <label className="block mb-2 text-sm font-semibold text-gray-600">
        期限日
      </label>
      <input
        type="datetime-local"
        value={deadline}
        onChange={(e) => setDeadline(e.target.value)}
        min={today}
        step={60}
        className="w-64 border border-gray-300 rounded px-3 py-2 mb-4 cursor-pointer"
      />
      <button
        onClick={handleSetDeadline} // クリックイベントを追加
        className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition-colors"
      >
        期限を設定
      </button>
      <button
        onClick={clickBack}
        className="mt-6 bg-gray-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition-colors"
      >
        プラン候補一覧画面へ
      </button>
    </div>
  );
}
