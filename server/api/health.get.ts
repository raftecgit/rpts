export default defineEventHandler(() => {

  return {
    application: 'RPTS',
    company: 'RAFTEC Tecnologia',
    version: '0.1.0',
    status: 'UP',
    timestamp: new Date().toISOString()
  }

})
