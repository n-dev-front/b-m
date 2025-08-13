# Modal Component

Переиспользуемый компонент модалки для различных диалогов в приложении.

## Использование

### Базовое использование

```jsx
import { Modal } from '@/components/ui';

const [isOpen, setIsOpen] = useState(false);

<Modal
  isOpen={isOpen}
  onClose={() => setIsOpen(false)}
  title="Заголовок модалки"
  confirmText="Подтвердить"
  cancelText="Отмена"
  onConfirm={() => {
    // Логика подтверждения
    console.log('Подтверждено!');
  }}
>
  <p>Содержимое модалки</p>
</Modal>;
```

### С иконками

```jsx
import { FaTelegramPlane, FaTimes } from 'react-icons/fa';

<Modal
  isOpen={isOpen}
  onClose={() => setIsOpen(false)}
  title="Оставить заявку"
  confirmText="Да"
  cancelText="Нет"
  confirmIcon={<FaTelegramPlane size={16} />}
  cancelIcon={<FaTimes size={16} />}
  onConfirm={handleConfirm}
>
  <p>Вы хотите купить этот товар?</p>
</Modal>;
```

### С товаром

```jsx
import { Modal, ModalProduct } from '@/components/ui';

<Modal
  isOpen={isOpen}
  onClose={() => setIsOpen(false)}
  title="Подтверждение покупки"
  confirmText="Купить"
  cancelText="Отмена"
  onConfirm={handlePurchase}
>
  <p>Подтвердите покупку товара:</p>
  <ModalProduct product={product} showQuantity={true} quantity={2} />
</Modal>;
```

### Без кнопок действий

```jsx
<Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Информация" showActions={false}>
  <p>Это информационная модалка без кнопок действий.</p>
</Modal>
```

## Props

### Modal

| Prop          | Тип                              | По умолчанию | Описание                      |
| ------------- | -------------------------------- | ------------ | ----------------------------- |
| `isOpen`      | `boolean`                        | -            | Открыта ли модалка            |
| `onClose`     | `function`                       | -            | Функция закрытия модалки      |
| `title`       | `string`                         | -            | Заголовок модалки             |
| `children`    | `ReactNode`                      | -            | Содержимое модалки            |
| `confirmText` | `string`                         | `'Да'`       | Текст кнопки подтверждения    |
| `cancelText`  | `string`                         | `'Нет'`      | Текст кнопки отмены           |
| `onConfirm`   | `function`                       | -            | Функция при подтверждении     |
| `onCancel`    | `function`                       | -            | Функция при отмене            |
| `showActions` | `boolean`                        | `true`       | Показывать ли кнопки действий |
| `confirmIcon` | `ReactNode`                      | -            | Иконка кнопки подтверждения   |
| `cancelIcon`  | `ReactNode`                      | -            | Иконка кнопки отмены          |
| `size`        | `'small' \| 'medium' \| 'large'` | `'medium'`   | Размер модалки                |

### ModalProduct

| Prop           | Тип       | По умолчанию | Описание                 |
| -------------- | --------- | ------------ | ------------------------ |
| `product`      | `object`  | -            | Объект товара            |
| `showQuantity` | `boolean` | `false`      | Показывать ли количество |
| `quantity`     | `number`  | `1`          | Количество товара        |

## Размеры

- `small`: 20rem (320px)
- `medium`: 25rem (400px)
- `large`: 31.25rem (500px)

## Особенности

- Закрытие по клику вне модалки
- Закрытие по клавише Escape
- Блокировка скролла body при открытии
- Анимация появления
- Адаптивный дизайн
- Размеры в rem для масштабируемости
