import { ListModel } from './model.js';
import { ListView } from './view.js';
import { ListController } from './controller.js';

// Точка входа: создаём MVC-компоненты и связываем их.
const model = new ListModel();
const view = new ListView(model);
new ListController(model, view);