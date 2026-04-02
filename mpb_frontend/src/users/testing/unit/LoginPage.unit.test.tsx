import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import LoginPage from "../../../../app/users/login/page";

const mockPush = jest.fn();

jest.mock("next/navigation", () => ({
    useRouter: () => ({ push: mockPush }),
}));
jest.mock(
    "react-google-recaptcha",
    () => {
        return function MockReCAPTCHA(props: {
            onChange?: (token: string | null) => void;
        }) {
            return (
                <button
                    type="button"
                    data-testid="mock-recaptcha"
                    onClick={() => props.onChange?.("test-recaptcha-token")}
                >
                    Complete reCAPTCHA
                </button>
            );
        };
    },
    { virtual: true }
);

describe("Login page reCAPTCHA flow", () => {
    beforeEach(() => {
        jest.clearAllMocks();
        localStorage.clear();
        (global.fetch as jest.Mock) = jest.fn().mockResolvedValue({
            ok: true,
            json: async () => ({
                accessToken: "access-token",
                refreshToken: "refresh-token",
                user: { email: "mups@example.com" },
                roles: ["Resident"],
            }),
        });
    });

    it("sends reCAPTCHA token with login payload", async () => {
        render(<LoginPage />);
        fireEvent.change(screen.getByPlaceholderText("example@misp.co.za"), {
            target: { value: "mups@example.com" },
        });
        fireEvent.change(screen.getByPlaceholderText("************"), {
            target: { value: "StrongP@ss1" },
        });
        fireEvent.click(screen.getByTestId("mock-recaptcha"));
        fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
        await waitFor(() => expect(global.fetch).toHaveBeenCalledTimes(1));
        const fetchCall = (global.fetch as jest.Mock).mock.calls[0];
        const requestBody = JSON.parse(fetchCall[1].body as string);
        expect(fetchCall[0]).toBe("http://localhost:3001/api/users/login");
        expect(requestBody).toMatchObject({
            email: "mups@example.com",
            password: "StrongP@ss1",
            recaptchaToken: "test-recaptcha-token",
        });
    });

    it("blocks submit and shows an error when reCAPTCHA is missing", async () => {
        render(<LoginPage />);
        fireEvent.change(screen.getByPlaceholderText("example@misp.co.za"), {
            target: { value: "mups@example.com" },
        });
        fireEvent.change(screen.getByPlaceholderText("************"), {
            target: { value: "StrongP@ss1" },
        });
        const signInButton = screen.getByRole("button", { name: "Sign in" });
        const form = signInButton.closest("form");
        expect(form).not.toBeNull();
        fireEvent.submit(form as HTMLFormElement);
        expect(
            await screen.findByText("Please complete the reCAPTCHA verification")
        ).toBeInTheDocument();
        expect(global.fetch).not.toHaveBeenCalled();
    });

    it("shows backend reCAPTCHA failure message when login is rejected", async () => {
        (global.fetch as jest.Mock).mockResolvedValueOnce({
            ok: false,
            json: async () => ({
                error: "reCAPTCHA verification failed. Please try again.",
            }),
        });

        render(<LoginPage />);
        fireEvent.change(screen.getByPlaceholderText("example@misp.co.za"), {
            target: { value: "mups@example.com" },
        });
        fireEvent.change(screen.getByPlaceholderText("************"), {
            target: { value: "StrongP@ss1" },
        });
        fireEvent.click(screen.getByTestId("mock-recaptcha"));
        fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

        expect(
            await screen.findByText("reCAPTCHA verification failed. Please try again.")
        ).toBeInTheDocument();
        expect(mockPush).not.toHaveBeenCalled();
    });
});
