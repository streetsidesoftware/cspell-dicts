/**
 * The signup form: a datepicker for the birthday, a dropdown for the country, and a recaptcha check before submit.
 */

export interface SignupRequest {
    fname: string;
    lname: string;
    email: string;
    birthday?: string;
    country: string;
    /** Keep the user signed in on this device. */
    nosave?: boolean;
}

export interface SignupOptions {
    /** The recaptcha sitekey for this domain. */
    sitekey: string;
    /** Called after the account was created or updated. */
    webhook?: string;
    datefmt?: string;
}

const defaultOptions: Partial<SignupOptions> = {
    datefmt: 'YYYY-MM-DD',
};

export class SignupForm {
    private readonly options: SignupOptions;
    private datepicker: HTMLInputElement | undefined;
    private dropdown: HTMLSelectElement | undefined;
    private scrollspy: IntersectionObserver | undefined;

    constructor(options: SignupOptions) {
        this.options = { ...defaultOptions, ...options };
    }

    /** Lifecycle: mount the form in its container. */
    mount(container: HTMLElement): void {
        this.datepicker = container.querySelector<HTMLInputElement>('input[type="date"]') ?? undefined;
        this.dropdown = container.querySelector<HTMLSelectElement>('select[name="country"]') ?? undefined;

        // Highlight the subnav item of the section that is in view.
        this.scrollspy = new IntersectionObserver((entries) => {
            for (const entry of entries) {
                const link = document.querySelector(`.subnav a[href="#${entry.target.id}"]`);
                link?.classList.toggle('active', entry.isIntersecting);
            }
        });
        container.querySelectorAll('section').forEach((section) => this.scrollspy?.observe(section));
    }

    /** Lifecycle: unmount the form and stop observing. */
    unmount(): void {
        this.scrollspy?.disconnect();
        this.scrollspy = undefined;
        this.datepicker = undefined;
        this.dropdown = undefined;
    }

    async submit(request: SignupRequest, token: string): Promise<void> {
        if (typeof token !== 'string' || !token) {
            throw new Error('The recaptcha check did not pass.');
        }
        const body = JSON.stringify({ ...request, sitekey: this.options.sitekey, token });
        // Upsert: the same email signs up again instead of failing.
        const response = await fetch('/api/users?upsert=true', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body,
        });
        if (!response.ok) {
            throw new Error(`Signup failed: ${response.status}`);
        }
        if (this.options.webhook) {
            await fetch(this.options.webhook, { method: 'POST', body });
        }
    }
}
