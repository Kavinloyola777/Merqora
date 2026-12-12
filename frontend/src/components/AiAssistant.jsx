
import { useState } from 'react'

function AiAssistant({
    datasets,
    selectedDatasetId,
    onDatasetChange,
    apiFetch
}) {
    const [prompt, setPrompt] = useState('')
    const [response, setResponse] = useState('')
    const [loading, setLoading] = useState(false)
    const [indexing, setIndexing] = useState(false)
    const [message, setMessage] = useState('')

    const handleIndex = async () => {
        if (!selectedDatasetId) {
            setMessage('Please select a dataset first.')
            return
        }

        try {
            setIndexing(true)
            setMessage('Indexing dataset...')
            setResponse('')

            const result = await apiFetch(
                `/api/ai/index/${selectedDatasetId}`,
                { method: 'POST' }
            )

            if (!result.ok) {
                throw new Error('Dataset indexing failed.')
            }

            const data = await result.json()

            setMessage(
                data.message || 'Dataset indexed successfully.'
            )
        } catch (error) {
            setMessage(error.message)
        } finally {
            setIndexing(false)
        }
    }

    const handleAsk = async (e) => {
        e.preventDefault()

        if (!selectedDatasetId || !prompt.trim()) {
            setMessage('Select a dataset and enter a question.')
            return
        }

        try {
            setLoading(true)
            setResponse('')
            setMessage('')

            const result = await apiFetch(
                `/api/ai/ask/${selectedDatasetId}`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ prompt })
                }
            )

            if (!result.ok) {
                throw new Error('Unable to get a response.')
            }

            const data = await result.json()

            setResponse(
                data.response || 'No response received.'
            )
        } catch (error) {
            setMessage(error.message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <section className="ai-assistant">

            <h2>AI Assistant</h2>

            <p>
                Ask questions about your uploaded business datasets.
            </p>

            <label htmlFor="aiDatasetSelect">
                Select Dataset
            </label>

            <select
                id="aiDatasetSelect"
                value={selectedDatasetId}
                onChange={(e) => {
                    onDatasetChange(e.target.value)
                    setResponse('')
                    setMessage('')
                }}
                disabled={
                    !datasets.length || loading || indexing
                }
            >
                <option value="">
                    Choose a dataset
                </option>

                {datasets.map(dataset => (
                    <option
                        key={dataset.id}
                        value={String(dataset.id)}
                    >
                        {dataset.datasetName} (ID: {dataset.id})
                    </option>
                ))}
            </select>

            <button
                type="button"
                onClick={handleIndex}
                disabled={
                    indexing || loading || !selectedDatasetId
                }
            >
                {indexing
                    ? 'Indexing...'
                    : 'Index Selected Dataset'}
            </button>

            {message && (
                <p>{message}</p>
            )}

            <form onSubmit={handleAsk}>

                <textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="Ask something about your dataset..."
                    rows="4"
                    disabled={loading || indexing}
                />

                <button
                    type="submit"
                    disabled={
                        loading ||
                        indexing ||
                        !selectedDatasetId ||
                        !prompt.trim()
                    }
                >
                    {loading ? 'Thinking...' : 'Ask AI'}
                </button>

            </form>

            {response && (
                <div className="ai-response">
                    <h3>AI Response</h3>
                    <p>{response}</p>
                </div>
            )}

        </section>
    )
}

export default AiAssistant
