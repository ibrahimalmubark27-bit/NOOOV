import { ConfirmForm } from "@/components/admin/confirm-form";
import { deleteSubscriberAction } from "@/lib/actions/admin";
import { formatDate } from "@/lib/format";
import { listSubscribers } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function AdminSubscribersPage() {
  const subscribers = await listSubscribers();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl text-ink">المشتركون</h1>
        <p className="mt-1 text-sm text-ink/55">
          {subscribers.length} مشتركًا في قائمة البريد — من نموذج «انضم إلى رحلتنا» في الموقع.
        </p>
      </div>

      <div className="overflow-hidden rounded border border-[#e2d8ca] bg-white">
        {subscribers.length === 0 ? (
          <p className="px-6 py-16 text-center text-sm text-ink/55">
            لا يوجد مشتركون بعد. سيظهر كل بريد يُسجّل من تذييل الموقع هنا.
          </p>
        ) : (
          <table className="w-full text-right text-sm">
            <thead className="bg-[#faf6ef]">
              <tr className="text-[10px] tracking-[0.14em] text-muted uppercase">
                <th className="px-5 py-3 font-normal">البريد الإلكتروني</th>
                <th className="px-3 py-3 font-normal">تاريخ الانضمام</th>
                <th className="px-5 py-3 font-normal">إجراء</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f1ebe1]">
              {subscribers.map((subscriber) => (
                <tr key={subscriber.id} className="hover:bg-[#faf6ef]">
                  <td className="px-5 py-3 text-xs text-ink/80" dir="ltr">
                    {subscriber.email}
                  </td>
                  <td className="px-3 py-3 text-[11px] text-muted">
                    {formatDate(subscriber.createdAt)}
                  </td>
                  <td className="px-5 py-3">
                    <ConfirmForm
                      action={deleteSubscriberAction.bind(null, subscriber.id)}
                      message={`إزالة ${subscriber.email} من القائمة؟`}
                    >
                      <button type="submit" className="text-[11px] text-[#8a3b2c] hover:underline">
                        إزالة
                      </button>
                    </ConfirmForm>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
