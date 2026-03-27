import React from "react";
import { isEnvBrowser } from "../../../utils/misc";
import "./index.scss";

interface Notification {
    id: number;
    type: "success" | "error" | "info";
    title: string;
    desc: string;
    duration: number;
}

let notificationId = 0;
let initialized = false;

const Notifications: React.FC = () => {
    const [items, setItems] = React.useState<Notification[]>([]);

    const add = React.useCallback((data: Omit<Notification, "id">) => {
        notificationId++;
        setItems((prev) => [...prev, { ...data, id: notificationId }]);
    }, []);

    const remove = React.useCallback((id: number) => {
        setItems((prev) => prev.filter((n) => n.id !== id));
    }, []);

    React.useEffect(() => {
        const handler = (e: MessageEvent) => {
            const d = e.data;
            if (!d || typeof d !== "object") return;

            if (d.action === "showNotification") {
                add({
                    type: d.type || "info",
                    title: d.title || "Notification",
                    desc: d.desc || "",
                    duration: d.duration || 4000,
                });
            }
        };

        window.addEventListener("message", handler);
        return () => window.removeEventListener("message", handler);
    }, [add]);

    React.useEffect(() => {
        if (!isEnvBrowser() || initialized) return;
        initialized = true;

        add({ type: "success", title: "Success", desc: "Success!", duration: 4000 });
        add({ type: "info", title: "Info", desc: "Info.", duration: 4000 });
        add({ type: "error", title: "Error", desc: "Error!", duration: 4000 });
    }, [add]);

    return (
        <div className="NotificationsWrapper">
            {items.map((n) => (
                <NotificationItem key={n.id} data={n} onRemove={remove} />
            ))}
        </div>
    );
};

interface ItemProps {
    data: Notification;
    onRemove: (id: number) => void;
}

const NotificationItem: React.FC<ItemProps> = ({ data, onRemove }) => {
    const ref = React.useRef<HTMLDivElement>(null);
    const exitTimer = React.useRef<number>();
    const fallbackTimer = React.useRef<number>();
    const completed = React.useRef(false);

    React.useEffect(() => {
        const el = ref.current;
        if (!el) return;

        requestAnimationFrame(() => {
            el.offsetWidth;
            el.classList.add("enter");
        });

        exitTimer.current = window.setTimeout(() => startExit(), data.duration);

        function handleTransitionEnd(e: Event) {
            if (e.target === el) {
                completed.current = true;
                cleanup();
            }
        }

        function startExit() {
            const currentEl = ref.current;
            if (!currentEl) return;
            currentEl.classList.remove("enter");
            currentEl.classList.add("exit");
            currentEl.addEventListener("transitionend", handleTransitionEnd);
            fallbackTimer.current = window.setTimeout(() => {
                if (!completed.current) cleanup();
            }, 600);
        }

        function cleanup() {
            if (exitTimer.current) {
                clearTimeout(exitTimer.current);
                exitTimer.current = undefined;
            }
            if (fallbackTimer.current) {
                clearTimeout(fallbackTimer.current);
                fallbackTimer.current = undefined;
            }
            const currentEl = ref.current;
            if (currentEl) {
                currentEl.removeEventListener("transitionend", handleTransitionEnd);
            }
            onRemove(data.id);
        }

        return () => {
            if (exitTimer.current) clearTimeout(exitTimer.current);
            if (fallbackTimer.current) clearTimeout(fallbackTimer.current);
            const currentEl = ref.current;
            if (currentEl) {
                currentEl.removeEventListener("transitionend", handleTransitionEnd);
            }
        };
    }, [data.id, data.duration, onRemove]);

    const accent =
        data.type === "success"
            ? "#23ff2a"
            : data.type === "error"
            ? "#ff1100"
            : "rgb(39, 140, 255)";

    return (
        <div ref={ref} id={`notif-${data.id}`} className={`Notification ${data.type}`}>
            <div className="NotificationBorder" style={{ backgroundColor: accent }} />
            <i className="fa-solid fa-circle-info" style={{ color: accent }} />
            <div className="NotificationContent">
                <div className="NotificationTitle">{data.title}</div>
                <div className="NotificationDesc">{data.desc}</div>
            </div>
            <div
                className="NotificationProgress"
                style={{
                    animationDuration: `${data.duration}ms`,
                    backgroundColor: accent,
                }}
            />
        </div>
    );
};


export default Notifications;