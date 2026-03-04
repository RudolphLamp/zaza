interface props {
    legend: string
}
export default function DescriptionBox({ legend }: props) {
    return (
        <fieldset className="fieldset w-full px-4 text-left">
            <legend className="fieldset-legend text-black">{legend}</legend>
            <textarea className="textarea h-24 w-full bg-white border-2 border-gray-800" placeholder="details..."></textarea>
        </fieldset>
    )
}