import { useEffect, useState } from "react";
import { Bell, CheckCheck, Loader2 } from "lucide-react";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import notificationService, {
  emitNotificationsUpdated,
  type NotificationItem,
} from "../../api/notificationService";

export function NotificationsPage() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadNotifications = async () => {
      setLoading(true);
      setError("");
      try {
        const items = await notificationService.getAll();
        setNotifications(items);
      } catch (err) {
        console.error("Erreur chargement notifications", err);
        setError("Impossible de charger les notifications.");
      } finally {
        setLoading(false);
      }
    };

    loadNotifications();
  }, []);

  const handleMarkAsRead = async (id: number) => {
    try {
      const updated = await notificationService.markAsRead(id);
      setNotifications((current) => {
        const next = current.map((item) => (item.id === id ? updated : item));
        emitNotificationsUpdated(next.filter((item) => !item.lu).length);
        return next;
      });
    } catch (err) {
      console.error("Erreur lecture notification", err);
      setError("Impossible de marquer cette notification comme lue.");
    }
  };

  const handleMarkAllAsRead = async () => {
    setSubmitting(true);
    setError("");
    try {
      await notificationService.markAllAsRead();
      setNotifications((current) => {
        const next = current.map((item) => ({
          ...item,
          lu: true,
          lu_le: item.lu_le ?? new Date().toISOString(),
        }));
        emitNotificationsUpdated(0);
        return next;
      });
    } catch (err) {
      console.error("Erreur lecture de toutes les notifications", err);
      setError("Impossible de marquer toutes les notifications comme lues.");
    } finally {
      setSubmitting(false);
    }
  };

  const unreadCount = notifications.filter((item) => !item.lu).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-gray-900">Notifications</h1>
          <p className="mt-1 text-gray-500">
            {loading ? "Chargement..." : `${notifications.length} notification(s), ${unreadCount} non lue(s)`}
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          className="rounded-lg"
          disabled={submitting || unreadCount === 0}
          onClick={handleMarkAllAsRead}
        >
          {submitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CheckCheck className="mr-2 h-4 w-4" />}
          Tout marquer comme lu
        </Button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-red-700">
          {error}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Historique</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
            </div>
          ) : notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <Bell className="mb-3 h-12 w-12 text-gray-300" />
              <p className="text-gray-500">Aucune notification pour le moment.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`rounded-xl border p-4 ${
                    notification.lu ? "border-gray-200 bg-white" : "border-blue-200 bg-blue-50"
                  }`}
                >
                  <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`inline-flex rounded px-2 py-1 text-xs font-semibold ${
                            notification.type_notif === "confirmation"
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {notification.type_notif === "confirmation" ? "Confirmation" : "Annulation"}
                        </span>
                        {!notification.lu && (
                          <span className="inline-flex rounded bg-blue-100 px-2 py-1 text-xs font-semibold text-blue-700">
                            Nouveau
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-900">{notification.message}</p>
                      <p className="text-xs text-gray-500">
                        {new Date(notification.envoye_le).toLocaleString("fr-FR")}
                      </p>
                    </div>

                    {!notification.lu && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="rounded-lg"
                        onClick={() => handleMarkAsRead(notification.id)}
                      >
                        Marquer comme lu
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
