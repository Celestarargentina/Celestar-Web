# Publicar / actualizar la web (GitHub Pages)

Repo: https://github.com/dmiann15/Celestar-Web (público). URL: https://dmiann15.github.io/Celestar-Web/

## Primera vez (en la carpeta Pagina, con Git instalado)
```
git init -b main
git add .
git commit -m "Sitio CelestAr"
git remote add origin https://github.com/dmiann15/Celestar-Web.git
git push -u origin main
```
Luego en GitHub: Settings > Pages > Source: "Deploy from a branch" > Branch: main / (root) > Save.

## Para actualizar (un solo comando)
Doble clic en `publicar.bat` (o `publicar.bat "mensaje"` en la terminal).

## Qué no se sube
`.gitignore` excluye `index-canva.html` y `_headers` (Pages no usa `_headers`; la CSP está en el meta de index.html). Legal/ no está dentro de Pagina, así que nunca se sube.
Nota: en GitHub Pages no se pueden fijar cabeceras como HSTS; GitHub ya sirve por HTTPS (activar "Enforce HTTPS" en Settings > Pages).
