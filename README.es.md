# 📱 movilnet-app 🚀

Esta es la aplicación móvil oficial de Movilnet, construida con **Expo**, **React Native** y **TypeScript**.

---

## 🛠️ Stack Tecnológico y Requisitos

- **Framework:** `Expo v54.0.x` y `React Native v0.81.x`
- **Lenguaje:** `TypeScript`
- **Gestor de Paquetes:** `pnpm v10.x` (o más reciente)
- **Node.js:** `>=18.0.0` (Se recomienda Node 20+)

---

## 🔒 Política de Seguridad: Control de Edad de Publicación

Para mitigar ataques a la cadena de suministro (como suplantación de paquetes o vulnerabilidades zero-day en paquetes recién publicados), este repositorio aplica un tiempo de espera de madurez para todas las dependencias:
- **Regla:** Se bloquea la instalación de paquetes o versiones de paquetes publicados hace menos de **10 días** (14,400 minutos).
- **Configurado en:** `pnpm-workspace.yaml` y `.npmrc` (parámetro `minimumReleaseAge` configurado en `14400`).
- **Comportamiento:** `pnpm` retrocederá automáticamente a la versión más reciente que cumpla con esta restricción de edad, o fallará la instalación si ninguna versión madura satisface el rango requerido.

---

## 🚦 Primeros Pasos

### 1. Instalación

Este proyecto utiliza `pnpm` de manera exclusiva. No utilices `npm` ni `yarn`.

```bash
# Instalación limpia de dependencias
pnpm install
```

### 2. Ejecutar la Aplicación

Inicia el servidor de desarrollo de Expo:

```bash
# Iniciar el servidor de desarrollo
pnpm expo start

# Ejecutar en Android (emulador o dispositivo conectado)
pnpm expo run:android

# Ejecutar en iOS (requiere macOS y simulador)
pnpm expo run:ios

# Iniciar en cliente web
pnpm expo start --web
```

---

## 📂 Arquitectura del Proyecto

```text
movilnet-app/
├── .expo/                  # Archivos temporales de caché de Expo
├── android/                # Directorio del proyecto nativo de Android
├── ios/                    # Directorio del proyecto nativo de iOS
├── assets/                 # Recursos de la app (imágenes, fuentes, splash screens)
├── App.tsx                 # Componente raíz principal de la aplicación
├── app.json                # Configuración del proyecto Expo
├── index.ts                # Punto de entrada de la aplicación
├── tsconfig.json           # Configuración de compilación de TypeScript
├── pnpm-workspace.yaml     # Configuración de workspace de pnpm y políticas de seguridad
└── .npmrc                  # Configuración local de npm (límites de edad de paquetes)
```

---

## 🤝 Reglas de Contribución

Todos los commits deben seguir la especificación de commits convencionales con emojis configurada en el resto de los repositorios del espacio de trabajo. Evita subir archivos temporales, lockfiles de npm o configuraciones de omisión.
