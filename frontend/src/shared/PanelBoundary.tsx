import { Component, ReactNode } from "react";
import { getLocale, translate } from "../i18n";

type Props = { children: ReactNode };
type State = { failed: boolean };

export class PanelBoundary extends Component<Props, State> {
  state: State = { failed: false };
  static getDerivedStateFromError(): State { return { failed: true }; }
  render() {
    if (this.state.failed) return <p className="notice">{translate("此页面暂时无法显示。请刷新页面后重试。", getLocale())}</p>;
    return this.props.children;
  }
}
