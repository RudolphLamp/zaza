export default function DescriptionBox() {
    return (
        <fieldset className="fieldset w-full px-4 text-left">
            <legend className="fieldset-legend text-black">Pending State Information</legend>
            <textarea className="textarea h-24 w-full bg-white border-2 border-gray-800" placeholder="details..."></textarea>
        </fieldset>
    )
}