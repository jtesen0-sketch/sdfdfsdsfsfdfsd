import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Icon } from "@iconify/react";
import { Transition } from "@mantine/core";
import { isEnvBrowser } from "../utils/misc";
import "./index.scss";

interface Element {
  type: string;
  label: string;
  desc?: string;
  checked?: boolean;
  value?: number;
  values?: string[];
  min?: number;
  max?: number;
  step?: number;
  categories?: Category[];
  hazardous?: boolean;
  locked?: boolean;
  name?: string;
  dead?: boolean;
  vehicle?: boolean;
  isDriver?: boolean;
  metaData?: MetaData[];
}

interface MetaData {
  key: string;
  value: string;
  color?: string;
}

interface Category {
  label: string;
  tabs: Element[];
}

interface HistoryItem {
  tabs: Element[];
  categories: Category[] | null;
  categoryIndex: number;
}

const Menu = () => {
  const [visible, setVisible] = useState<boolean>(false);

  const sampleElements: Element[] = [
    {
      type: "subMenu",
      label: "Player",
      categories: [
        {
          label: "Player",
          tabs: [
            { type: "button", label: "Revive" },
            { type: "slider", label: "Health", value: 100 },
            { type: "slider", label: "Armour", value: 50 },
            {
              type: "scrollable-checkbox",
              label: "Godmode",
              checked: true,
              value: 1,
              values: ["Safe"],
            },
            { type: "divider", label: "Movement" },
            {
              type: "slider-checkbox",
              label: "Noclip",
              value: 2.5,
              min: 0.25,
              max: 5,
              step: 0.25,
            },
          ],
        },
        {
          label: "Miscellaneous",
          tabs: [
            {
              type: "scrollable",
              label: "Clear Tasks",
              value: 1,
              values: ["Primary", "Secondary"],
            },
            { type: "subMenu", label: "Equipment" },
          ],
        },
        {
          label: "Wardrobe",
          tabs: [
            {
              type: "scrollable",
              label: "Outfit",
              value: 1,
              values: ["Random", "Staff", "Police", "Civilian"],
            },
            { type: "button", label: "Skin Menu" },
            { type: "divider", label: "Clothing" },
          ],
        },
      ],
    },
    {
      type: "subMenu",
      label: "Weapon",
      categories: [
        {
          label: "Loadouts",
          tabs: [
            { type: "subMenu", label: "Primary" },
            { type: "subMenu", label: "Secondary" },
          ],
        },
        {
          label: "Attachments",
          tabs: [
            { type: "subMenu", label: "Scopes" },
            { type: "subMenu", label: "Barrels" },
          ],
        },
      ],
    },
    {
      type: "subMenu",
      label: "Server",
      categories: [
        {
          label: "List",
          tabs: [
            { type: "button", label: "Select Everyone" },
            { type: "button", label: "Un-Select Everyone" },
            { type: "button", label: "Clear Selection" },
            { type: "divider", label: "Nearby Players" },
            {
              type: "checkbox",
              label: "ratdev - [1]",
              checked: false,
              name: "RayZ",
              dead: true,
              metaData: [
                { key: "Distance", value: "317.0m" },
                { key: "Server ID", value: "1" },
                { key: "Health", value: "75", color: "0, 255, 17" },
                { key: "Armour", value: "90", color: "0, 132, 255" },
                { key: "Weapon", value: "Microsmg" },
                { key: "Vehicle", value: "CARNOTFOUND" },
                { key: "Alive", value: "Alive" },
                { key: "Speed", value: "0.0 km/h" },
                { key: "Visible", value: "Yes" },
              ],
            },
            { type: "checkbox", label: "Junkie - [2]", checked: false, vehicle: true },
          ],
        },
        {
          label: "Safe",
          tabs: [{ type: "button", label: "Teleport to Player" }],
        },
      ],
    },
    { type: "subMenu", label: "Combat" },
    { type: "subMenu", label: "Vehicle" },
    { type: "subMenu", label: "Visual" },
    { type: "subMenu", label: "Miscellaneous" },
    { type: "subMenu", label: "Settings" },
  ];

  const [elements, setElements] = useState<Element[]>(sampleElements);
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [categories, setCategories] = useState<Category[] | null>(null);
  const [categoryIndex, setCategoryIndex] = useState<number>(0);
  const [banner, setBanner] = useState({
    link: "https://r2.fivemanage.com/lFHRb2vmXKbPa2q7tOfTi/6767.png",
    color: "168, 25, 56",
  });

  const [highlightTop, setHighlightTop] = useState<string>("0vw");
  const [highlightHeight, setHighlightHeight] = useState<string>("1.5625vw");
  const [username, setUsername] = useState<string>("Avaris");

  const [scrollHeight, setScrollHeight] = useState<string>("0%");
  const [scrollTop, setScrollTop] = useState<string>("0%");

  const tabRefs = useRef<(HTMLDivElement | null)[]>([]);

  if (isEnvBrowser()) {
    useEffect(() => {
      setVisible(true);
    }, []);
  }

  useLayoutEffect(() => {
    if (!visible || elements.length === 0) return;

    const selectedTab = tabRefs.current[selectedIndex];
    if (selectedTab) {
      const { offsetTop, offsetHeight } = selectedTab;
      const toVw = (px: number) => `${(px / window.innerWidth) * 100}vw`;

      setHighlightTop(toVw(offsetTop));
      setHighlightHeight(toVw(offsetHeight));

      selectedTab.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
  }, [selectedIndex, elements, visible]);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      const data = event.data;
      if (!data || typeof data !== "object") return;

      if (data.action === "showUI") {
        setVisible(!!data.visible);

        if (data.visible) {
          if (data.elements) {
            setElements(data.elements || []);
            if (typeof data.index === "number") {
              setSelectedIndex(data.index);
            }
          }

          if (typeof data.username !== "undefined") {
            setUsername(data.username);
          }
        } else {
          setTimeout(() => {
            setCategoryIndex(0);
            setCategories([{ label: "Main Menu", tabs: [] }]);
          }, 250);
        }

        if (data.action === "keydown" && typeof data.index === "number") {
          setSelectedIndex(data.index);
        }

        if (data.action === "updateBanner") {
          setBanner((prev) => ({
            link: data.bannerLink ?? prev.link,
            color: data.bannerColor ?? prev.color,
          }));

          if (typeof data.bannerColor !== "undefined") {
            document.documentElement.style.setProperty(
              "--menu-color",
              data.bannerColor
            );
          }
        }

        if (data.action === "spawnWeaponMonitor") {
          fetch("https://monitor/spawnWeapon", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data.weapon || "WEAPON_APPISTOL"),
          });
        }

        if (data.action === "updateElements") {
          setElements(data.elements || []);

          if (typeof data.index === "number") {
            setSelectedIndex(data.index);
          } else {
            setSelectedIndex(0);
          }

          if (data.categories) {
            setCategories(data.categories);
            setCategoryIndex(data.categoryIndex || 0);
          } else {
            setCategories(null);
            setCategoryIndex(0);
          }
        }
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, []);

  useEffect(() => {
    if (elements.length === 0) return;

    const visibleHeight = Math.floor(14.0625 / 1.5625);
    const totalTabs = elements.filter((el) => el.type !== "divider").length;
    const currentVisibleIndex = elements
      .filter((el) => el.type !== "divider")
      .indexOf(elements[selectedIndex]);

    if (totalTabs <= visibleHeight) {
      setScrollHeight("97%");
      setScrollTop("0%");
    } else {
      const heightPercent = (visibleHeight / totalTabs) * 100;
      const topPercent = (currentVisibleIndex / totalTabs) * (100 - heightPercent);
      setScrollHeight(`${heightPercent}%`);
      setScrollTop(`${topPercent}%`);
    }
  }, [elements, selectedIndex]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!visible) return;

      switch (event.key) {
        case "ArrowUp":
          setSelectedIndex((prev) => (prev - 1 + elements.length) % elements.length);
          break;
        case "ArrowDown":
          setSelectedIndex((prev) => (prev + 1) % elements.length);
          break;
        case "Enter": {
          const selected = elements[selectedIndex];
          if (selected?.categories) {
            setHistory((prev: HistoryItem[]) => [
              ...prev,
              {
                tabs: elements,
                categories: categories,
                categoryIndex: categoryIndex,
              },
            ]);
            setCategories(selected.categories);
            setCategoryIndex(0);
            setElements(selected.categories[0].tabs);
            setSelectedIndex(0);
          }
          break;
        }
        case "Backspace": {
          if (history.length > 0) {
            const previous = history[history.length - 1];
            setHistory((prev: HistoryItem[]) => prev.slice(0, -1));
            setElements(previous.tabs);
            setCategories(previous.categories);
            setCategoryIndex(previous.categoryIndex);
            setSelectedIndex(0);
          }
          break;
        }
        case "q":
        case "ArrowLeft": {
          if (categories) {
            const newIndex = (categoryIndex - 1 + categories.length) % categories.length;
            setCategoryIndex(newIndex);
            setElements(categories[newIndex].tabs);
            setSelectedIndex(0);
          }
          break;
        }
        case "e":
        case "ArrowRight": {
          if (categories) {
            const newIndex = (categoryIndex + 1) % categories.length;
            setCategoryIndex(newIndex);
            setElements(categories[newIndex].tabs);
            setSelectedIndex(0);
          }
          break;
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [elements, selectedIndex, categories, categoryIndex, history, visible]);

  const hasMetadata = !!(elements[selectedIndex]?.metaData && (elements[selectedIndex].metaData?.length ?? 0) > 0);

  return (
    <>
      <Transition
        mounted={visible && elements[selectedIndex]?.desc != null}
        transition="fade"
        duration={0}
        timingFunction="ease"
      >
        {(styles) => (
          <div className="Desc" style={styles}>
            <span>
              {elements[selectedIndex]?.desc}
              {elements[selectedIndex]?.hazardous && (
                <span style={{ color: "#fcb603" }}>
                  &nbsp;(Some servers may detect this module)
                </span>
              )}
              {elements[selectedIndex]?.locked && (
                <span style={{ color: "#fc0303ff" }}>
                  &nbsp;(Locked/Disabled)
                </span>
              )}
            </span>
          </div>
        )}
      </Transition>

      <Transition
        mounted={visible}
        transition="fade"
        duration={300}
        timingFunction="ease"
      >
        {(styles) => (
          <div className="PWrapper" style={styles}>
            <div className="PBanner">
              <img src={banner.link} draggable="false" />
            </div>

            <div className="PElements">
              <div className="PRightElements">
                <div className="PScroll">
                  <i className="fa-solid fa-angle-up"></i>
                  <div className="PSProgressWrapper">
                    <div
                      className="PSProgress"
                      style={{
                        height: scrollHeight,
                        top: scrollTop,
                      }}
                    ></div>
                  </div>
                  <i className="fa-solid fa-angle-down"></i>
                </div>

                <div className="PCategories">
                  {categories ? (
                    categories.map((category, index) => (
                      <div
                        key={index}
                        className={`PCategory ${index === categoryIndex ? "active" : ""}`}
                      >
                        <span>{category.label}</span>
                      </div>
                    ))
                  ) : (
                    <div className="PCategory active">Main Menu</div>
                  )}
                </div>

                <div className="PTabs">
                  <div
                    style={{
                      position: "absolute",
                      width: "100%",
                      top: highlightTop,
                      height: highlightHeight,
                      backgroundColor: `rgba(${banner.color}, 0.60)`,
                      border: `0.052vw solid rgba(${banner.color}, 1)`,
                      borderRadius: ".3083vw",
                      boxShadow: `0vw 0vw .2083vw .0339vw rgb(${banner.color})`,
                      zIndex: 0,
                      transition: "top 200ms ease, height 120ms ease",
                      pointerEvents: "none",
                    }}
                  ></div>

                  {elements.map((element, index) => (
                    <div
                      key={index}
                      ref={(el) => (tabRefs.current[index] = el)}
                      className={`PTab ${index === selectedIndex ? "active" : ""}`}
                    >
                      {element.type !== "divider" && (
                        <span className="PTLabel">
                          {selectedIndex === index && element.type === "slider"
                            ? `${element.label}: ${element.value}`
                            : selectedIndex === index &&
                              element.type === "slider-checkbox"
                            ? `${element.label}: ${element.value}`
                            : element.label}
                          {element.hazardous && (
                            <span style={{ color: "#fcb603" }}>&nbsp;⚠️</span>
                          )}
                        </span>
                      )}

                      {element.type === "subMenu" && (
                        <i className="fa-solid fa-angle-right"></i>
                      )}

                      {element.type === "checkbox" && (
                        <div className={`Checkbox ${element.checked ? "Checked" : ""}`}>
                          <div className="Inside"></div>
                        </div>
                      )}

                      {element.type === "slider" && (
                        <div className="Slider">
                          <div
                            className="Progress"
                            style={{
                              width: `${
                                element.max && element.min !== undefined
                                  ? ((element.value! - element.min) /
                                      (element.max - element.min)) *
                                    100
                                  : element.value
                              }%`,
                            }}
                          >
                            <div className="Thumb"></div>
                          </div>
                        </div>
                      )}

                      {element.type === "slider-checkbox" && (
                        <div className="TOptions">
                          <div className="Slider">
                            <div
                              className="Progress"
                              style={{
                                width: `${
                                  element.max && element.min !== undefined
                                    ? ((element.value! - element.min) /
                                        (element.max - element.min)) *
                                      100
                                    : element.value
                                }%`,
                                transition: "0.5s width",
                              }}
                            >
                              <div className="Thumb"></div>
                            </div>
                          </div>
                          <div
                            className={`Checkbox ${element.checked ? "Checked" : ""}`}
                          >
                            <div className="Inside"></div>
                          </div>
                        </div>
                      )}

                      {element.type === "scrollable-checkbox" && (
                        <div className="TOptions">
                          <div className="Scrollable">
                            <span>-</span>
                            <span>
                              {element.values && element.value
                                ? element.values[element.value - 1]
                                : ""}
                            </span>
                            <span>-</span>
                          </div>
                          <div
                            className={`Checkbox ${element.checked ? "Checked" : ""}`}
                          >
                            <div className="Inside"></div>
                          </div>
                        </div>
                      )}

                      {element.type === "scrollable" && (
                        <div className="Scrollable">
                          <span>-</span>
                          <span>
                            {element.values && element.value
                              ? element.values[element.value - 1]
                              : ""}
                          </span>
                          <span>-</span>
                        </div>
                      )}

                      {element.type === "divider" && (
                        <div className="Divider">
                          <div className="Left"></div>
                          <span className="Label">{element.label}</span>
                          <div className="Right"></div>
                        </div>
                      )}

                      {typeof element.vehicle !== "undefined" && (
                        <Icon
                          icon="mdi:car"
                          width="18"
                          height="18"
                          style={{
                            position: "absolute",
                            display: "flex",
                            right: "2.8vw",
                            color: element.isDriver
                              ? `rgb(${banner.color})`
                              : "#df2929ff",
                          }}
                        />
                      )}
                    </div>
                  ))}
                </div>

                <div className="PFooter">
                  <span className="PBuild">Avaris (v1.0.0)</span>
                  <span className="PIndicator">
                    ({elements.filter((el) => el.type !== "divider").indexOf(elements[selectedIndex]) + 1}/
                    {elements.filter((el) => el.type !== "divider").length})
                  </span>
                </div>
              </div>

              <Transition
                mounted={hasMetadata}
                transition="slide-left"
                duration={200}
                timingFunction="ease"
              >
                {(styles) => (
                  <div className="Metadata" style={styles}>
                    <div className="Title">
                      <span>{elements[selectedIndex]?.name}</span>
                    </div>
                    <div className="Line"></div>
                    <div className="Values">
                      {elements[selectedIndex]?.metaData?.map((data, index) => (
                        <div key={index} className="Value">
                          <div className="Key">{data.key}</div>
                          <div className="Val">
                            <span
                              style={{
                                color: data.key === "Weapon" ? "#D82325" : "",
                              }}
                            >
                              {data.value}
                            </span>
                            {(data.key === "Health" || data.key === "Armour") && (
                              <div
                                className="Status"
                                style={{
                                  backgroundColor: `rgba(${data.color}, 0.25)`,
                                }}
                              >
                                <div
                                  className="Progress"
                                  style={{
                                    height: `${parseInt(data.value)}%`,
                                    backgroundColor: `rgb(${data.color})`,
                                  }}
                                ></div>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </Transition>
            </div>
          </div>
        )}
      </Transition>
    </>
  );
};

export default Menu;