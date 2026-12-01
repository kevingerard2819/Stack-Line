import {
  test,
  expect,
  type Page,
  type APIRequestContext,
} from "@playwright/test";
const api = (
  process.env.API_BASE_URL ||
  process.env.VITE_API_BASE_URL ||
  "http://127.0.0.1:8000"
).replace(/\/$/, "");
type Role = "admin" | "auditor" | "technician";
function credentials(role: Role) {
  const prefix = `EVAL_${role.toUpperCase()}`;
  const username = process.env[`${prefix}_USERNAME`],
    password = process.env[`${prefix}_PASSWORD`];
  if (!username || !password)
    throw new Error(
      `Set ${prefix}_USERNAME and ${prefix}_PASSWORD before running tests.`,
    );
  return { username, password };
}
async function login(page: Page, role: Role) {
  await page.goto("/");
  const values = credentials(role);
  await page.getByLabel("Username", { exact: true }).fill(values.username);
  await page.getByLabel("Password", { exact: true }).fill(values.password);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Warehouse overview" }),
  ).toBeVisible({ timeout: 15000 });
}
async function auth(context: APIRequestContext, role: Role) {
  const response = await context.post(`${api}/api/auth/login/`, {
    data: credentials(role),
  });
  expect(response.ok()).toBeTruthy();
  return { Authorization: `Token ${(await response.json()).token}` };
}
async function freeLocation(
  context: APIRequestContext,
  headers: Record<string, string>,
) {
  const response = await context.get(`${api}/api/warehouse/`, { headers });
  const body = await response.json();
  const location = body.locations.find(
    (item: { pallet: unknown }) => !item.pallet,
  );
  if (!location)
    throw new Error(
      "Tests need at least one free location. Use a fresh evaluation database.",
    );
  return location.code as string;
}
const unique = () =>
  `E2E-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`.toUpperCase();

test("technician loads, inspects and unloads a pallet through the UI", async ({
  page,
  request,
}) => {
  const headers = await auth(request, "technician");
  const code = await freeLocation(request, headers),
    number = unique();
  let palletId: number | undefined;
  try {
    await login(page, "technician");
    await page
      .getByRole("button", { name: "Load pallet", exact: true })
      .click();
    const dialog = page.getByRole("dialog");
    await dialog.getByLabel("Pallet number").fill(number);
    await dialog.getByLabel("Barcode").fill(`${number}-BC`);
    await dialog.getByLabel("Product name").fill("E2E control modules");
    await dialog.getByLabel("Quantity").fill("42");
    await dialog.getByLabel("Destination").selectOption(code);
    await dialog.getByRole("button", { name: "Confirm load" }).click();
    await expect(dialog).not.toBeVisible();
    await expect(
      page.getByRole("button", { name: `${code} Occupied`, exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "E2E control modules" }),
    ).toBeVisible();
    await expect(page.getByText("42 units", { exact: true })).toBeVisible();
    const stock = await (
      await request.get(`${api}/api/warehouse/`, { headers })
    ).json();
    palletId = stock.locations.find(
      (item: { code: string }) => item.code === code,
    ).pallet.id;
    await page.getByRole("button", { name: "Inventory", exact: false }).click();
    await page.getByLabel("Search inventory").fill(number);
    await expect(page.getByRole("row").filter({ hasText: number })).toHaveCount(
      1,
    );
    await page.getByRole("button", { name: "View details" }).click();
    await page
      .getByRole("button", { name: "Unload pallet", exact: true })
      .click();
    await page
      .getByRole("button", { name: "Confirm unload", exact: true })
      .click();
    await expect(
      page.getByRole("button", { name: `${code} Free`, exact: true }),
    ).toBeVisible();
    const after = await (
      await request.get(`${api}/api/warehouse/`, { headers })
    ).json();
    expect(
      after.locations.find((item: { code: string }) => item.code === code)
        .pallet,
    ).toBeNull();
  } finally {
    if (palletId)
      await request.post(`${api}/api/unloads/`, {
        headers,
        data: { location: code, pallet_id: palletId },
      });
  }
});

test("auditor sees insights but cannot mutate stock or manage users", async ({
  page,
  request,
}) => {
  await login(page, "auditor");
  await expect(
    page.getByRole("button", { name: "Load pallet", exact: true }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Team & access", exact: true }),
  ).toHaveCount(0);
  await page.getByRole("button", { name: "Insights", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Storage capacity over time" }),
  ).toBeVisible();
  await page.getByText("View daily values").click();
  await expect(page.getByRole("table").getByRole("row")).toHaveCount(8);
  const headers = await auth(request, "auditor");
  expect(
    (await request.post(`${api}/api/loads/`, { headers, data: {} })).status(),
  ).toBe(403);
  expect(
    (await request.post(`${api}/api/unloads/`, { headers, data: {} })).status(),
  ).toBe(403);
  expect((await request.get(`${api}/api/users/`, { headers })).status()).toBe(
    403,
  );
});

test("occupied-location, duplicate identifier, invalid quantity and transfer-point safeguards", async ({
  request,
}) => {
  const headers = await auth(request, "technician"),
    code = await freeLocation(request, headers),
    number = unique();
  let id: number | undefined;
  const payload = {
    number,
    barcode: `${number}-BC`,
    product: "Validation fixture",
    quantity: 3,
    location: code,
  };
  try {
    const loaded = await request.post(`${api}/api/loads/`, {
      headers,
      data: payload,
    });
    expect(loaded.status()).toBe(201);
    id = (await loaded.json()).id;
    const conflict = await request.post(`${api}/api/loads/`, {
      headers,
      data: { ...payload, number: unique(), barcode: unique() },
    });
    expect(conflict.status()).toBe(400);
    const next = await freeLocation(request, headers);
    expect(
      (
        await request.post(`${api}/api/loads/`, {
          headers,
          data: { ...payload, location: next },
        })
      ).status(),
    ).toBe(409);
    expect(
      (
        await request.post(`${api}/api/loads/`, {
          headers,
          data: {
            ...payload,
            number: unique(),
            barcode: unique(),
            location: next,
            quantity: 0,
          },
        })
      ).status(),
    ).toBe(400);
    expect(
      (
        await request.post(`${api}/api/loads/`, {
          headers,
          data: {
            ...payload,
            number: unique(),
            barcode: unique(),
            location: "A1",
          },
        })
      ).status(),
    ).toBe(400);
    const state = await (
      await request.get(`${api}/api/warehouse/`, { headers })
    ).json();
    expect(
      state.locations.find((item: { code: string }) => item.code === code)
        .pallet.id,
    ).toBe(id);
  } finally {
    if (id)
      await request.post(`${api}/api/unloads/`, {
        headers,
        data: { location: code, pallet_id: id },
      });
  }
});

test("another session sees stock changes within five seconds", async ({
  page,
  request,
}) => {
  await login(page, "auditor");
  const headers = await auth(request, "technician"),
    code = await freeLocation(request, headers),
    number = unique();
  let id: number | undefined;
  try {
    await expect(
      page.getByRole("button", { name: `${code} Free`, exact: true }),
    ).toBeVisible();
    const loaded = await request.post(`${api}/api/loads/`, {
      headers,
      data: {
        number,
        barcode: `${number}-BC`,
        product: "Cross-session fixture",
        quantity: 1,
        location: code,
      },
    });
    expect(loaded.status()).toBe(201);
    id = (await loaded.json()).id;
    await expect(
      page.getByRole("button", { name: `${code} Occupied`, exact: true }),
    ).toBeVisible({ timeout: 5000 });
    await request.post(`${api}/api/unloads/`, {
      headers,
      data: { location: code, pallet_id: id },
    });
    await expect(
      page.getByRole("button", { name: `${code} Free`, exact: true }),
    ).toBeVisible({ timeout: 5000 });
  } finally {
    if (id)
      await request.post(`${api}/api/unloads/`, {
        headers,
        data: { location: code, pallet_id: id },
      });
  }
});

test("stale unload cannot remove a replacement pallet", async ({ request }) => {
  const headers = await auth(request, "technician"),
    code = await freeLocation(request, headers);
  const load = async () => {
    const number = unique();
    const r = await request.post(`${api}/api/loads/`, {
      headers,
      data: {
        number,
        barcode: `${number}-BC`,
        product: "Stale request fixture",
        quantity: 1,
        location: code,
      },
    });
    expect(r.status()).toBe(201);
    return (await r.json()).id as number;
  };
  const first = await load();
  expect(
    (
      await request.post(`${api}/api/unloads/`, {
        headers,
        data: { location: code, pallet_id: first },
      })
    ).status(),
  ).toBe(200);
  const second = await load();
  try {
    expect(
      (
        await request.post(`${api}/api/unloads/`, {
          headers,
          data: { location: code, pallet_id: first },
        })
      ).status(),
    ).toBe(409);
    const state = await (
      await request.get(`${api}/api/warehouse/`, { headers })
    ).json();
    expect(
      state.locations.find((item: { code: string }) => item.code === code)
        .pallet.id,
    ).toBe(second);
  } finally {
    await request.post(`${api}/api/unloads/`, {
      headers,
      data: { location: code, pallet_id: second },
    });
  }
});

test("admin creates a user and can reset password and revoke access", async ({
  page,
  request,
}) => {
  await login(page, "admin");
  const headers = await auth(request, "admin"),
    username = unique().toLowerCase();
  const initial = unique() + unique(),
    replacement = unique() + unique();
  let id: number | undefined;
  try {
    await page
      .getByRole("button", { name: "Team & access", exact: true })
      .click();
    await page.getByRole("button", { name: "Add user", exact: true }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByLabel("Display name").fill("Test operator");
    await dialog.getByLabel("Username", { exact: true }).fill(username);
    await dialog
      .getByRole("combobox", { name: /^Role/ })
      .selectOption("technician");
    await dialog.getByLabel("Password", { exact: true }).fill(initial);
    await dialog.getByRole("button", { name: "Save user" }).click();
    await expect(dialog).not.toBeVisible();
    const row = page.getByRole("row").filter({ hasText: username });
    await expect(row).toBeVisible();
    const userList = await (
      await request.get(`${api}/api/users/`, { headers })
    ).json();
    id = userList.find((u: { username: string }) => u.username === username).id;
    const signed = await request.post(`${api}/api/auth/login/`, {
      data: { username, password: initial },
    });
    expect(signed.status()).toBe(200);
    const oldToken = (await signed.json()).token;
    await row.getByRole("button", { name: "Edit access" }).click();
    await page.getByLabel("Reset password (optional)").fill(replacement);
    await page.getByRole("button", { name: "Save user" }).click();
    await expect(page.getByRole("dialog")).not.toBeVisible();
    expect(
      (
        await request.get(`${api}/api/warehouse/`, {
          headers: { Authorization: `Token ${oldToken}` },
        })
      ).status(),
    ).toBe(401);
    expect(
      (
        await request.post(`${api}/api/auth/login/`, {
          data: { username, password: replacement },
        })
      ).status(),
    ).toBe(200);
    await row.getByRole("button", { name: "Edit access" }).click();
    await page.getByLabel("Account access").selectOption("false");
    await page.getByRole("button", { name: "Save user" }).click();
    await expect(page.getByRole("dialog")).not.toBeVisible();
    await expect(row.getByText("Disabled", { exact: true })).toBeVisible();
    expect(
      (
        await request.post(`${api}/api/auth/login/`, {
          data: { username, password: replacement },
        })
      ).status(),
    ).toBe(401);
  } finally {
    if (id)
      await request.patch(`${api}/api/users/${id}/`, {
        headers,
        data: { is_active: false },
      });
  }
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.getByRole("button", { name: "Sign out", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Welcome back", exact: true }),
  ).toBeVisible();
});

test("mobile floor fits the viewport and navigation remains usable", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await login(page, "technician");
  await expect(
    page.getByRole("button", { name: "A1 transfer point" }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBeTruthy();
  await page.getByRole("button", { name: "Open navigation" }).click();
  await page.getByRole("button", { name: "Shuttle", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Shuttle status" }),
  ).toBeVisible();
  await expect(page.getByRole("heading", { name: "SH-001" })).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBeTruthy();
});

test("anonymous access is blocked and technician cannot read admin or audit endpoints", async ({
  page,
  request,
}) => {
  expect((await request.get(`${api}/api/warehouse/`)).status()).toBe(401);
  const headers = await auth(request, "technician");
  expect((await request.get(`${api}/api/users/`, { headers })).status()).toBe(
    403,
  );
  expect(
    (await request.get(`${api}/api/analytics/`, { headers })).status(),
  ).toBe(403);
  await page.goto("/");
  await page
    .getByLabel("Username", { exact: true })
    .fill("nonexistent-test-user");
  await page.getByLabel("Password", { exact: true }).fill("invalid-password");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page.getByRole("alert")).toContainText(
    "Incorrect username or password",
  );
});
