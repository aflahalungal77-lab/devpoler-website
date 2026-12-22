# DevPoler Website

Static account creation and email verification website for the DevPoler Developer Discovery Terminal.

## Features

- Account registration using the existing DevPoler authentication API
- Six-digit email verification
- Resend verification code
- CLI installation guide for the Node.js package
- Updated terminal user flow: install, launch, then register
- Python package marked as coming soon while the package is updated
- Responsive polar-white and emerald interface

## Install DevPoler

### Node.js CLI

Install the CLI globally. Source repository: https://github.com/aflahalungal77-lab/devpoler

```bash
npm install -g devpoler
```

Launch it from your terminal:

```bash
devpoler
```

At the DevPoler prompt, type `register` and follow the registration steps.

### Python package

The Python version is not fully updated yet. A refreshed release is coming soon.

The package page is [DevPoler on PyPI](https://pypi.org/project/devpoler/#description). The planned installation command is:

```bash
pip install devpoler
```

Do not treat the Python package as ready for use until the updated release is announced.

## Stack

Plain HTML, CSS and JavaScript. No build step or server-side runtime is required.

## API

The website communicates with the existing authentication service:

`https://devpoler-auth.vercel.app`

It uses the same request shapes as the DevPoler CLI:

- `POST /api/register` — `{ name, username, email, password }`
- `POST /api/verify` — `{ email, otp }`
- `POST /api/resend-otp` — `{ email }`

The API must allow browser requests from the deployed website origin through CORS. If the browser reports a CORS error, configure the API's allowed origins to include the website domain.

## Local preview

Open `index.html` in a browser, or serve this folder with any static web server.

## Deployment

Import this repository into Vercel (or another static host). No framework preset, build command, or output directory is needed; deploy the repository root.
