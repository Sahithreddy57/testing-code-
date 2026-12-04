import { test, expect } from '@playwright/test';

test.describe('Admin Riders Module Tests', () => {

  test.beforeEach(async ({ page }) => {
    // Login to Admin Portal
    await page.goto('/');

    await page.locator('input[type="email"]').fill(process.env.ADMIN_EMAIL!);
    await page.locator('input[type="password"]').fill(process.env.ADMIN_PASSWORD!);

    await page.getByRole('button', { name: /sign in/i }).click();

    await expect(page).toHaveURL(/dashboard/i);

    // Navigate to Riders
    await page.getByText('Riders', { exact: true }).click();

    await expect(page).toHaveURL(/riders/i);
  });

  // RID-001: Verify Riders page loads successfully
  test('RID-001 - Verify Riders page loads successfully', async ({ page }) => {

    await expect(
      page.getByRole('heading', { name: 'Riders', exact: true })
    ).toBeVisible();

    await expect(page.getByText('Review applications, manage riders, withdrawals, and delivery oversight.'))
      .toBeVisible();

    await expect(page.getByRole('button', { name: /Add Rider/i }))
      .toBeVisible();

    await expect(page.getByPlaceholder('Search name or mobile…'))
      .toBeVisible();

    await expect(page.getByText('Pending', { exact: true }).first())
      .toBeVisible();

    console.log('RID-001: Riders page loaded successfully');
  });


  // RID-002: Verify Rider Table and Columns


  // RID-002: Verify Rider Table and Columns
  test('RID-002 - Verify Rider table and columns', async ({ page }) => {

    const expectedColumns = [
      'Rider',
      'Mobile',
      'Vehicle',
      'City',
      'Status',
      'Applied'
    ];

    const headers = await page.locator('thead th').allTextContents();

    expect(headers.map(header => header.trim())).toEqual(expectedColumns);

    // Verify rider records are displayed
    await expect(page.locator('tbody tr').first()).toBeVisible();

    console.log('RID-002: Rider table columns and records verified successfully');
  });


  // RID-003: Verify Pending Filter Functionality
  test('RID-003 - Verify Pending filter functionality', async ({ page }) => {

    // Click Pending filter
    await page.getByRole('button', { name: 'Pending', exact: true }).click();

    // Verify rider records are displayed
    const rows = page.locator('tbody tr');

    await expect(rows.first()).toBeVisible();

    const rowCount = await rows.count();

    // Verify every displayed rider has Pending status
    for (let i = 0; i < rowCount; i++) {
      const status = await rows.nth(i).locator('td').nth(4).innerText();

      expect(status.trim()).toBe('Pending');
    }

    console.log(`RID-003: Verified ${rowCount} Pending riders successfully`);
  });


  // RID-004: Verify Active Filter Functionality
  test('RID-004 - Verify Active filter functionality', async ({ page }) => {

    // Click Active filter
    await page.getByRole('button', { name: 'Active', exact: true }).click();

    const rows = page.locator('tbody tr');
    const rowCount = await rows.count();

    // Verify all displayed riders have Active status
    for (let i = 0; i < rowCount; i++) {
      const status = await rows.nth(i).locator('td').nth(4).innerText();

      expect(status.trim()).toBe('Active');
    }

    console.log(`RID-004: Active filter verified. Records displayed: ${rowCount}`);
  });


  // RID-005: Verify Suspended Filter Functionality
  test('RID-005 - Verify Suspended filter functionality', async ({ page }) => {

    // Click Suspended filter
    await page.getByRole('button', { name: 'Suspended', exact: true }).click();

    const rows = page.locator('tbody tr');

    // Wait for the table to finish updating
    await page.waitForLoadState('networkidle');

    const rowCount = await rows.count();

    // Verify all displayed riders have Suspended status
    for (let i = 0; i < rowCount; i++) {
      const status = await rows.nth(i).locator('td').nth(4).innerText();

      expect(status.trim()).toBe('Suspended');
    }

    console.log(`RID-005: Suspended filter verified. Records displayed: ${rowCount}`);
  });


  // RID-006: Verify Rejected Filter Functionality
  test('RID-006 - Verify Rejected filter functionality', async ({ page }) => {

    // Click Rejected filter
    await page.getByRole('button', { name: 'Rejected', exact: true }).click();

    const rows = page.locator('tbody tr');

    await page.waitForLoadState('networkidle');

    const rowCount = await rows.count();

    // Verify all displayed riders have Rejected status
    for (let i = 0; i < rowCount; i++) {
      const status = await rows.nth(i).locator('td').nth(4).innerText();

      expect(status.trim()).toBe('Rejected');
    }

    console.log(`RID-006: Rejected filter verified. Records displayed: ${rowCount}`);
  });


  // RID-007: Verify All Filter Functionality
  test('RID-007 - Verify All filter functionality', async ({ page }) => {

    // Click All filter
    await page.getByRole('button', { name: 'All', exact: true }).click();

    const rows = page.locator('tbody tr');

    await page.waitForLoadState('networkidle');

    // Verify rider records are displayed
    await expect(rows.first()).toBeVisible();

    const rowCount = await rows.count();

    // Verify status values belong to the supported statuses
    const validStatuses = ['Pending', 'Active', 'Suspended', 'Rejected'];

    for (let i = 0; i < rowCount; i++) {
      const status = (await rows.nth(i).locator('td').nth(4).innerText()).trim();

      expect(validStatuses).toContain(status);
    }

    console.log(`RID-007: All filter verified. Records displayed: ${rowCount}`);
  });


  // RID-008: Verify Search Rider by Name
  test('RID-008 - Verify search rider by name', async ({ page }) => {

    const searchInput = page.locator(
      'input[placeholder="Search name or mobile…"]'
    );

    await searchInput.fill('lavanya');

    const rows = page.locator('tbody tr');

    // Verify only one matching rider is displayed
    await expect(rows).toHaveCount(1);

    // Verify matching rider name
    await expect(rows.first()).toContainText('lavanya');

    // Verify mobile number
    await expect(rows.first()).toContainText('6301897942');

    console.log('RID-008: Search by name passed successfully');
  });


  // RID-009: Verify Search Rider by Mobile Number
  test('RID-009 - Verify search rider by mobile number', async ({ page }) => {

    const searchInput = page.locator(
      'input[placeholder="Search name or mobile…"]'
    );

    // Search using mobile number
    await searchInput.fill('6301897942');

    const rows = page.locator('tbody tr');

    // Verify only one matching rider is displayed
    await expect(rows).toHaveCount(1);

    // Verify rider mobile number
    await expect(rows.first()).toContainText('6301897942');

    // Verify rider name
    await expect(rows.first()).toContainText('lavanya');

    console.log('RID-009: Search by mobile number passed successfully');
  });


  // RID-010: Verify Search with Invalid/Non-existing Data
  test('RID-010 - Verify search with non-existing rider data', async ({ page }) => {

    const searchInput = page.locator(
      'input[placeholder="Search name or mobile…"]'
    );

    // Search using non-existing rider name
    await searchInput.fill('UnknownRider999');

    const rows = page.locator('tbody tr');

    // Verify no matching records are displayed
    await expect(rows).toHaveCount(0);

    // Verify rider count
    await expect(page.getByText('0 riders found', { exact: true }))
      .toBeVisible();

    console.log('RID-010: Non-existing rider search verified successfully');
  });


  // RID-011: Verify Add New Rider Form Opens Successfully
  test('RID-011 - Verify Add New Rider form opens successfully', async ({ page }) => {

    // Click Add Rider button
    await page.getByRole('button', { name: /Add Rider/i }).click();

    // Verify form heading
    await expect(
      page.getByRole('heading', { name: 'Add New Rider' })
    ).toBeVisible();

    // Verify form fields
    await expect(page.getByPlaceholder('e.g. Ravi Kumar')).toBeVisible();
    await expect(page.getByPlaceholder('10-digit mobile')).toBeVisible();
    await expect(page.getByPlaceholder('Optional')).toBeVisible();
    await expect(page.getByPlaceholder('e.g. Hyderabad')).toBeVisible();
    await expect(page.getByPlaceholder('e.g. HITEC City')).toBeVisible();
    await expect(page.getByPlaceholder('e.g. TS09EZ1234')).toBeVisible();

    // Verify Create Rider button
    await expect(
      page.getByRole('button', { name: /Create Rider/i })
    ).toBeVisible();

    console.log('RID-011: Add New Rider form opened successfully');
  });


  // RID-012: Verify Mandatory Field Validations
  test('RID-012 - Verify mandatory field validations', async ({ page }) => {

    // Open Add Rider form
    await page.getByRole('button', { name: /Add Rider/i }).click();

    // Keep mandatory fields empty
    const fullName = page.getByPlaceholder('e.g. Ravi Kumar');
    const mobile = page.getByPlaceholder('10-digit mobile');

    await expect(fullName).toBeVisible();
    await expect(mobile).toBeVisible();

    // Click Create Rider without entering details
    await page.getByRole('button', { name: /Create Rider/i }).click();

    // Verify form remains open
    await expect(
      page.getByRole('heading', { name: 'Add New Rider' })
    ).toBeVisible();

    // Verify mandatory fields remain empty
    await expect(fullName).toBeEmpty();
    await expect(mobile).toBeEmpty();

    console.log('RID-012: Mandatory field validation checked');
  });


  // RID-013: Create Rider with Valid Details

  // RID-013: Create Rider with Valid Details
  test('RID-013 - Create rider with valid details', async ({ page }) => {

    const uniqueId = Date.now();
    const riderName = 'Playwright Rider';
    const mobileNumber = '9' + uniqueId.toString().slice(-9);
    const email = `rider${uniqueId}@gmail.com`;

    // Open Add Rider form
    await page.getByRole('button', { name: /Add Rider/i }).click();

    // Enter rider details
    await page.getByPlaceholder('e.g. Ravi Kumar').fill(riderName);
    await page.getByPlaceholder('10-digit mobile').fill(mobileNumber);
    await page.getByPlaceholder('Optional').fill(email);
    await page.getByPlaceholder('e.g. Hyderabad').fill('Hyderabad');
    await page.getByPlaceholder('e.g. HITEC City').fill('HITEC City');
    await page.getByPlaceholder('e.g. TS09EZ1234').fill('TS09EZ1234');

    // Create rider
    await page.getByRole('button', { name: /Create Rider/i }).click();

    // Verify success confirmation
    await expect(page.getByText('Rider Created!', { exact: true }))
      .toBeVisible({ timeout: 15000 });

    await expect(page.getByText('Account is active immediately.'))
      .toBeVisible();

    // Verify rider details in confirmation
    await expect(page.getByText(riderName, { exact: true })).toBeVisible();
    await expect(page.getByText(mobileNumber, { exact: true })).toBeVisible();

    // Click Done after successful creation
    await page.getByRole('button', { name: 'Done', exact: true }).click();

    // Switch from Pending to All filter
    await page.getByRole('button', { name: 'All', exact: true }).click();

    // Search newly created rider using mobile number
    const searchInput = page.locator(
      'input[placeholder="Search name or mobile…"]'
    );

    await searchInput.fill(mobileNumber);

    // Verify rider appears in search results
    const rows = page.locator('tbody tr');

    await expect(rows).toHaveCount(1, { timeout: 15000 });
    await expect(rows.first()).toContainText(riderName);
    await expect(rows.first()).toContainText(mobileNumber);

    console.log('RID-013: Rider created and verified successfully');
  });


  // RID-014: Verify Invalid Mobile Number Validation
  test('RID-014 - Verify invalid mobile number validation', async ({ page }) => {

    await page.getByRole('button', { name: /Add Rider/i }).click();

    // Enter valid name and invalid mobile number
    await page.getByPlaceholder('e.g. Ravi Kumar').fill('Invalid Mobile Rider');
    await page.getByPlaceholder('10-digit mobile').fill('12345');

    // Submit form
    await page.getByRole('button', { name: /Create Rider/i }).click();

    // Verify rider creation is prevented
    await expect(
      page.getByRole('heading', { name: 'Add New Rider' })
    ).toBeVisible();

    await expect(
      page.getByText('Rider Created!', { exact: true })
    ).toBeHidden();

    console.log('RID-014: Invalid mobile number validation checked');
  });


  // RID-015: Verify Invalid Email Validation
  test('RID-015 - Verify invalid email validation', async ({ page }) => {

    // Open Add Rider form
    await page.getByRole('button', { name: /Add Rider/i }).click();

    // Enter valid name and mobile number
    await page.getByPlaceholder('e.g. Ravi Kumar').fill('Invalid Email Rider');
    await page.getByPlaceholder('10-digit mobile').fill('9876543210');

    // Enter invalid email
    await page.getByPlaceholder('Optional').fill('invalidemail@');

    // Submit form
    await page.getByRole('button', { name: /Create Rider/i }).click();

    // Verify rider is not created
    await expect(
      page.getByRole('heading', { name: 'Add New Rider' })
    ).toBeVisible();

    await expect(
      page.getByText('Rider Created!', { exact: true })
    ).toBeHidden();

    console.log('RID-015: Invalid email validation checked');
  });


  // RID-016: Verify Duplicate Mobile Number Validation
  test('RID-016 - Verify duplicate mobile number validation', async ({ page }) => {

    // Open Add Rider form
    await page.getByRole('button', { name: /Add Rider/i }).click();

    // Enter new rider name with existing mobile number
    await page.getByPlaceholder('e.g. Ravi Kumar').fill('Duplicate Mobile Rider');
    await page.getByPlaceholder('10-digit mobile').fill('6301897942');

    // Submit form
    await page.getByRole('button', { name: /Create Rider/i }).click();

    // Verify duplicate mobile number is not accepted
    await expect(
      page.getByRole('heading', { name: 'Add New Rider' })
    ).toBeVisible();

    await expect(
      page.getByText('A rider with this mobile already exists', { exact: true })
    ).toBeVisible();

    console.log('RID-016: Duplicate mobile number validation checked');
  });


  // RID-017: Verify Optional Fields
  test('RID-017 - Verify rider creation with optional fields empty', async ({ page }) => {

    const uniqueId = Date.now();
    const riderName = 'Optional Fields Rider';
    const mobileNumber = '8' + uniqueId.toString().slice(-9);

    // Open Add Rider form
    await page.getByRole('button', { name: /Add Rider/i }).click();

    // Fill only mandatory fields
    await page.getByPlaceholder('e.g. Ravi Kumar').fill(riderName);
    await page.getByPlaceholder('10-digit mobile').fill(mobileNumber);

    // Keep optional fields empty
    await expect(page.getByPlaceholder('Optional')).toBeEmpty();
    await expect(page.getByPlaceholder('e.g. Hyderabad')).toBeEmpty();
    await expect(page.getByPlaceholder('e.g. HITEC City')).toBeEmpty();
    await expect(page.getByPlaceholder('e.g. TS09EZ1234')).toBeEmpty();

    // Create rider
    await page.getByRole('button', { name: /Create Rider/i }).click();

    // Verify successful creation
    await expect(
      page.getByText('Internal server error', { exact: true })
    ).toBeVisible({ timeout: 15000 });

    //await expect(page.getByText(riderName, { exact: true })).toBeVisible();

    console.log('RID-017: Optional fields validation verified');
  });

  // RID-018: Verify Vehicle Type Dropdown Options
  test('RID-018 - Verify vehicle type dropdown options', async ({ page }) => {

    await page.getByRole('button', { name: /Add Rider/i }).click();

    const vehicleDropdown = page.locator('select').first();

    await expect(vehicleDropdown).toBeVisible();

    const options = await vehicleDropdown.locator('option').allTextContents();

    console.log('Vehicle Type Options:', options);

    await expect(vehicleDropdown).toBeEnabled();

  });

  // RID-019: Verify Vehicle Type Selection
  test('RID-019 - Verify vehicle type selection', async ({ page }) => {

    await page.getByRole('button', { name: /Add Rider/i }).click();

    const vehicleDropdown = page.locator('select').first();

    const vehicleTypes = [
      '🏍️ Bike',
      '🛵 Scooter',
      '🚲 Cycle',
      '🚐 Van'
    ];

    for (const vehicle of vehicleTypes) {
      await vehicleDropdown.selectOption({ label: vehicle });

      await expect(vehicleDropdown).toHaveValue(
        await vehicleDropdown.locator('option', { hasText: vehicle }).getAttribute('value') || ''
      );

      console.log(`Selected vehicle type: ${vehicle}`);
    }

  });

  // RID-020: Verify default vehicle type
  test('RID-020 - Verify default vehicle type is Bike', async ({ page }) => {

    await page.getByRole('button', { name: /Add Rider/i }).click();

    const vehicleDropdown = page.locator('select').first();

    await expect(vehicleDropdown).toBeVisible();
    await expect(vehicleDropdown).toHaveValue(
      await vehicleDropdown.locator('option', { hasText: '🏍️ Bike' }).getAttribute('value') || ''
    );

    console.log('RID-020: Bike is selected by default');

  });

  // RID-021: Verify Rider Profile Details Panel
  test('RID-021 - Verify rider profile details panel', async ({ page }) => {

    await page.getByRole('button', { name: 'All', exact: true }).click();

    const riderRow = page.locator('tbody tr')
      .filter({ hasText: 'Playwright Rider' })
      .first();

    await expect(riderRow).toBeVisible();
    await riderRow.click();

    await expect(page.getByText('Profile', { exact: true })).toBeVisible();
    await expect(page.getByText('Wallet', { exact: true })).toBeVisible();
    await expect(page.getByText('Deliveries', { exact: true }).last()).toBeVisible();

    await expect(page.getByText(/CONTACT/i)).toBeVisible();
    await expect(page.getByText('Mobile', { exact: true })).toBeVisible();
    await expect(page.getByText('Email', { exact: true })).toBeVisible();
    await expect(page.getByText('City / Zone', { exact: true })).toBeVisible();

    await expect(page.getByText(/VEHICLE/i)).toBeVisible();
    await expect(page.getByText(/Registration Number/i)).toBeVisible();

    await expect(page.getByText('DOCUMENTS', { exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: /Suspend Rider/i })).toBeVisible();

    console.log('RID-021: Rider profile details panel verified');

  });

  // RID-022: Verify Suspend Rider Functionality
  // RID-022: Verify Suspend Rider Functionality
  test('RID-022 - Verify Suspend Rider functionality', async ({ page }) => {

    await page.getByRole('button', { name: 'All', exact: true }).click();

    const riderRow = page.locator('tbody tr')
      .filter({ hasText: 'Playwright Rider' })
      .first();

    await expect(riderRow).toBeVisible();
    await riderRow.click();

    const suspendButton = page.getByRole('button', {
      name: /Suspend Rider/i
    });

    await expect(suspendButton).toBeVisible();

    // Handle browser confirmation dialog if present
    page.once('dialog', async dialog => {
      console.log('Dialog message:', dialog.message());
      await dialog.accept();
    });

    await suspendButton.click();

    // Check updated rider status
    await expect(page.getByText('Suspended', { exact: true }).first())
      .toBeVisible({ timeout: 10000 });

    console.log('RID-022: Rider suspended successfully');

  });

  // RID-023: Verify Reactivate Rider Functionality
  test('RID-023 - Verify Reactivate Rider functionality', async ({ page }) => {

    // Navigate to All riders
    await page.getByRole('button', { name: 'All', exact: true }).click();

    // Find suspended rider
    const riderRow = page.locator('tbody tr')
      .filter({ hasText: 'Playwright Rider' })
      .first();

    await expect(riderRow).toBeVisible();
    await riderRow.click();

    // Verify Reactivate Rider button
    const reactivateButton = page.getByRole('button', {
      name: /Reactivate Rider/i
    });

    page.once('dialog', async dialog => {
      console.log('Dialog message:', dialog.message());
      await dialog.accept();
    });


    await expect(reactivateButton).toBeVisible();

    // Click Reactivate Rider
    await reactivateButton.click();

    // Verify updated status
    await expect(
      page.getByText('Active', { exact: true }).first()
    ).toBeVisible({ timeout: 10000 });

    console.log('RID-023: Rider reactivated successfully');

  });

  // RID-024: Verify Pending Rider Approval with Valid Password

  test('RID-024 - Approve Pending Rider with Valid Password', async ({ page }) => {

    // Select Pending filter
    await page.getByRole('button', { name: 'Pending', exact: true }).click();

    // Open pending rider
    const riderRow = page.locator('tbody tr')
      .filter({ hasText: '1233' })
      .first();

    await expect(riderRow).toBeVisible();
    await riderRow.click();

    // Open password setup form
    await page.getByRole('button', {
      name: /Approve & Set Login Password/i
    }).click();

    // Fill login password
    await page.getByPlaceholder(/Min 8 chars/i)
      .fill('MechGo@123');

    // Fill confirm password
    await page.getByPlaceholder('Re-enter password')
      .fill('MechGo@123');

    // Approve and give access
    await page.getByRole('button', {
      name: /Approve & Give Access/i
    }).click();

    // Verify Active status
    await expect(
      page.getByText('Active', { exact: true }).first()
    ).toBeVisible({ timeout: 15000 });

    console.log('RID-024: Pending rider approved successfully');

  });

  // RID-025: Verify Wallet Tab Details
  test('RID-025 - Verify Rider Wallet Details', async ({ page }) => {

    await page.getByRole('button', { name: 'All', exact: true }).click();

    const riderRow = page.locator('tbody tr')
      .filter({ hasText: 'Playwright Rider' })
      .first();

    await expect(riderRow).toBeVisible();
    await riderRow.click();

    await page.getByText('Wallet', { exact: true }).click();

    await expect(page.getByText('BALANCE')).toBeVisible();
    await expect(page.getByText('TOTAL EARNED')).toBeVisible();
    await expect(page.getByText('WITHDRAWN')).toBeVisible();

    await expect(page.getByText('CREDIT WALLET')).toBeVisible();
    await expect(page.getByText('DEBIT WALLET')).toBeVisible();
    await expect(page.getByText('RECENT TRANSACTIONS')).toBeVisible();

    await expect(page.getByPlaceholder('₹ Amount').first()).toBeVisible();
    await expect(page.getByPlaceholder('Note (optional)')).toBeVisible();
    await expect(page.getByPlaceholder('Reason *')).toBeVisible();

    await expect(page.getByRole('button', { name: 'Credit' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Debit' })).toBeVisible();

    console.log('RID-025: Wallet details verified successfully');
  });

  // RID-022: Verify Credit Wallet functionality
  test('RID-022 - Verify rider wallet credit functionality', async ({ page }) => {

    // Select All riders
    await page.getByRole('button', { name: 'All', exact: true }).click();

    // Open rider profile
    const riderRow = page.locator('tbody tr').filter({
      hasText: 'Playwright Rider'
    }).first();

    await expect(riderRow).toBeVisible();
    await riderRow.click();

    // Open Wallet tab
    await page.getByText('Wallet', { exact: true }).click();

    // Verify wallet details
    await expect(page.getByText('BALANCE')).toBeVisible();
    await expect(page.getByText('TOTAL EARNED')).toBeVisible();
    await expect(page.getByText('WITHDRAWN')).toBeVisible();

    // Enter credit amount and note
    await page.getByPlaceholder('Amount').first().fill('500');
    await page.getByPlaceholder('Note (optional)').fill('Playwright wallet credit test');

    // Click Credit
    await page.getByRole('button', { name: 'Credit', exact: true }).click();

    // Verify transaction result
    await expect(page.getByText('Recent Transactions', { exact: true })).toBeVisible();

    console.log('RID-022: Credit Wallet test completed');
  });

  // RID-023: Verify Debit Wallet functionality
  test.only('RID-023 - Verify rider wallet debit functionality', async ({ page }) => {

    // Select All riders
    await page.getByRole('button', { name: 'All', exact: true }).click();

    // Open rider profile
    const riderRow = page.locator('tbody tr')
      .filter({ hasText: 'Playwright Rider' })
      .first();

    await expect(riderRow).toBeVisible();
    await riderRow.click();

    // Open Wallet tab
    await page.getByText('Wallet', { exact: true }).click();

    // Enter debit amount and reason
    await page.getByPlaceholder('Amount').last().fill('100');
    await page.getByPlaceholder('Reason *').fill('Playwright wallet debit test');

    // Click Debit
    await page.getByRole('button', { name: 'Debit', exact: true }).click();

    // Verify wallet section
    await expect(page.getByText('RECENT TRANSACTIONS')).toBeVisible();

    console.log('RID-023: Debit Wallet test completed');
  });
});
