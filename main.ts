import { Compartment } from '@codemirror/state';
import { MarkEdit } from 'markedit-api';
import { startHostWatch } from './src/host';
import { goToLine, statusBar } from './src/statusBar';
import { statusBarTheme } from './src/theme';

const visibility = new Compartment();
let shown = true;

MarkEdit.addExtension([
  statusBarTheme,
  visibility.of(statusBar),
]);

MarkEdit.onEditorReady((view) => {
  startHostWatch();
  if (!shown) {
    view.dispatch({ effects: visibility.reconfigure([]) });
  }
});

MarkEdit.addMainMenuItem([
  {
    title: 'Status Bar',
    state: () => ({ isSelected: shown }),
    action: () => {
      shown = !shown;
      const view = MarkEdit.editorView;
      if (!view) return;
      view.dispatch({
        effects: visibility.reconfigure(shown ? statusBar : []),
      });
    },
  },
  {
    title: 'Go to Line…',
    action: () => {
      const view = MarkEdit.editorView;
      if (view) void goToLine(view);
    },
  },
]);
