import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BookingForm } from "@/components/booking-form";
import { BookingList } from "@/components/booking-list";
import { booking, slot } from "./fixtures";

const reply = (status: number, body: unknown) => ({ ok: status < 400, status, json: async () => body }) as Response;

function renderDashboard() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <BookingForm slots={[slot]} />
      <BookingList />
    </QueryClientProvider>,
  );
}

const fetchMock = jest.fn();
beforeEach(() => {
  fetchMock.mockReset().mockResolvedValue(reply(200, { data: [booking] }));
  global.fetch = fetchMock;
});

const sentBookings = () => fetchMock.mock.calls.filter(([, options]) => options?.method === "POST");

describe("BookingForm", () => {
  it("shows validation messages for empty input and sends nothing", async () => {
    renderDashboard();
    await userEvent.click(screen.getByRole("button", { name: "Book appointment" }));

    expect(screen.getByText("Choose a clinic slot")).toBeInTheDocument();
    expect(screen.getByText(/tell the doctor why you are coming/i)).toBeInTheDocument();
    expect(screen.getByLabelText("Clinic slot")).toBeInvalid();
    expect(sentBookings()).toHaveLength(0);
  });

  it("shows the booking at once, then rolls back and shows the message when the API returns 409", async () => {
    let answer: (response: Response) => void = () => {};
    renderDashboard();
    const list = await screen.findByRole("list", { name: "My appointments" });

    await userEvent.selectOptions(screen.getByLabelText("Clinic slot"), "1");
    await userEvent.type(screen.getByLabelText("Reason for your visit"), "Blurry vision");
    fetchMock.mockImplementation((_url, options) =>
      options.method === "POST"
        ? new Promise<Response>((resolve) => (answer = resolve))
        : Promise.resolve(reply(200, { data: [booking] })),
    );
    await userEvent.click(screen.getByRole("button", { name: "Book appointment" }));

    // The API has not answered yet, but the booking is already in the list.
    expect(await within(list).findByText("Blurry vision")).toBeInTheDocument();
    expect(sentBookings()).toHaveLength(1);

    answer(reply(409, { message: "Slot already taken" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Slot already taken");
    await waitFor(() => expect(within(list).queryByText("Blurry vision")).not.toBeInTheDocument());
    expect(within(list).getByText("Tooth pain")).toBeInTheDocument();
  });
});
