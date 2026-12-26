import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    // eslint-disable-next-line no-console
    console.error('Unhandled UI error', error, info);
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div className="state state--error" role="alert" style={{ margin: '15vh auto', maxWidth: 420 }}>
        <h3>Something went wrong</h3>
        <p>The page hit an unexpected problem. Reloading usually fixes it.</p>
        <button type="button" className="btn btn--primary" onClick={() => window.location.assign('/')}>
          <span>Reload the app</span>
        </button>
      </div>
    );
  }
}
