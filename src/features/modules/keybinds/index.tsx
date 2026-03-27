import React, { useState, useEffect } from "react";
import { Transition } from "@mantine/core";
import { isEnvBrowser } from "../../../utils/misc";
import "./index.scss";
import { Icon as EP } from "@iconify/react";

interface Option {
    keyLabel: string;
    type: string;
    label: string;
    checked?: boolean;
}

const Keybinds: React.FC = () => {
    const [visible, setVisible] = useState(false);
    const [binds, setBinds] = useState<Option[]>([
        { keyLabel: "U", type: "checkbox", label: "Noclip", checked: true },
        { keyLabel: "H", type: "checkbox", label: "Freecam", checked: false },
        { keyLabel: "Z", type: "button", label: "Refill Health" },
        { keyLabel: "Z", type: "button", label: "Refill Armour" },
    ]);

    useEffect(() => {
        if (isEnvBrowser()) setVisible(true);
    }, []);

    useEffect(() => {
        const listener = (e: MessageEvent) => {
            const data = e.data;
            if (!data?.action) return;

            if (data.action === "displayBinds") {
                setVisible(data.visible);
                if (data.binds) setBinds(data.binds);
            }
        };

        window.addEventListener("message", listener);
        return () => window.removeEventListener("message", listener);
    }, [binds.length]);

    return (
        <Transition mounted={visible} transition="fade" duration={500} timingFunction="ease">
            {(styles) => (
                <div className="KBLWrapper" style={styles}>
                    
                    {}
                    <div className="Header">
                        <EP className="Icon" icon="fe:keyboard" width="16" height="16" />
                        <span>Keybinds</span>
                    </div>

                    {}
                    <div className="Keybinds">
                        {binds.map((bind, i) => (
                            <div key={i} className="Keybind">

                                <div className="Label">{bind.label}</div>

                                <div className="Elements">
                                    <span>
                                        {bind.type === "checkbox" || bind.type === "slider-checkbox"
                                            ? `(${bind.keyLabel})`
                                            : bind.keyLabel}
                                    </span>

                                    {(bind.type === "checkbox" || bind.type === "slider-checkbox") && (
                                        <span
                                            style={{
                                                color: bind.checked ? "white" : "rgba(255, 255, 255, 0.50)",
                                            }}
                                        >
                                            {bind.checked ? "On" : "Off"}
                                        </span>
                                    )}
                                </div>

                            </div>
                        ))}
                    </div>

                </div>
            )}
        </Transition>
    );
};

export default Keybinds;
