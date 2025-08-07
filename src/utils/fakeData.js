// categories.js
import { GiKitchenKnives } from 'react-icons/gi'; // Заменяем IoBlenderOutline на GiKitchenKnives
import { IoMdWoman } from 'react-icons/io';
import {
  IoBagOutline,
  IoCarSportOutline,
  IoFitnessOutline,
  IoFootstepsOutline,
  IoGameControllerOutline,
  IoHomeOutline,
  IoLaptopOutline,
  IoManOutline,
  IoNutritionOutline,
  IoPawOutline,
  IoSchoolOutline,
  IoSparklesOutline,
  IoStorefrontOutline,
  IoTennisballOutline,
  IoWarningOutline,
} from 'react-icons/io5';
import { LuArmchair } from 'react-icons/lu';

export const categories = [
  { name: 'Бренды', icon: IoStorefrontOutline },
  { name: 'Женщинам', icon: IoMdWoman },
  { name: 'Обувь', icon: IoFootstepsOutline },
  { name: 'Детям', icon: IoTennisballOutline },
  { name: 'Мужчинам', icon: IoManOutline },
  { name: 'Дом', icon: IoHomeOutline },
  { name: 'Красота', icon: IoSparklesOutline },
  { name: 'Аксессуары', icon: IoBagOutline },
  { name: 'Электроника', icon: IoLaptopOutline },
  { name: 'Игрушки', icon: IoGameControllerOutline },
  { name: 'Мебель', icon: LuArmchair },
  { name: 'Товары для взрослых', icon: IoWarningOutline, isAdult: true },
  { name: 'Продукты', icon: IoNutritionOutline },
  { name: 'Бытовая техника', icon: GiKitchenKnives }, // Заменено
  { name: 'Зоотовары', icon: IoPawOutline },
  { name: 'Спорт', icon: IoFitnessOutline },
  { name: 'Автотовары', icon: IoCarSportOutline },
  { name: 'Школа', icon: IoSchoolOutline },
];
