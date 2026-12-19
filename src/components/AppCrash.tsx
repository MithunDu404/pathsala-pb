import { Component, type ReactNode } from 'react';

/** Without this a single drawing error leaves a blank white page, and an installed app has no reload button. */
export default class AppCrash extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.error('The app stopped drawing.', error);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    const admin = location.hash.startsWith('#/mentor');
    const offline = !navigator.onLine;
    const text = admin
      ? {
          title: 'This page could not be shown',
          body: offline ? 'There is no internet connection, and this part of the page was not downloaded yet.' : 'Something went wrong while drawing it. The details are in the browser console.',
          again: 'Reload',
          home: 'Back to the admin home',
        }
      : {
          title: 'পাতাটা খোলা গেল না',
          body: offline
            ? 'ইন্টারনেট নেই, আর এই পাতাটা এখনও ফোনে নামানো হয়নি। নেট চালু করে আবার খোলো। তোমার লেখা আর অগ্রগতি এই ফোনে রাখা আছে।'
            : 'কিছু একটা গোলমাল হয়েছে। তোমার লেখা আর অগ্রগতি এই ফোনে রাখা আছে, হারায়নি।',
          again: 'আবার খোলো',
          home: 'হোমে যাও',
        };
    return (
      <div className="mx-auto max-w-md space-y-4 p-6" role="alert" lang={admin ? 'en' : undefined}>
        <h1 className="text-2xl">{text.title}</h1>
        <p className="text-ink-2">{text.body}</p>
        <button type="button" onClick={() => location.reload()} className="btn-primary w-full">
          {text.again}
        </button>
        <button
          type="button"
          onClick={() => {
            location.hash = admin ? '#/mentor' : '#/';
            location.reload();
          }}
          className="min-h-12 w-full rounded-xl border border-line-strong font-semibold"
        >
          {text.home}
        </button>
      </div>
    );
  }
}
